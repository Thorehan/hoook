# Hoook görsel dil referansları (08/12)

Üç yön:

- **A, Askıda Menü olgun:** tavandan ip/halatla sarkan çıkartma etiketler; kalın koyu kontur, düz dolgu, hafif salınım; menüler asılı tabela gibi.
- **B, Oyuncak / çıkartma 2,5D:** plastik oyuncak hissi, yumuşak hacim, iç gölge ve parlama, kalın yuvarlak şekiller, doygun renk (hybrid-casual vitrin ekranı).
- **C, El çizimi kuyu / fener:** taş, ahşap, ip, pirinç fener dokusu; sıcak fener ışığı ile soğuk gece kontrastı; elle çizilmiş kontur.

## Doğrulama durumu ve sınırlar

- **Doğrulandı:** sayfa WebFetch ile açıldı, oyun adı ve geliştirici eşleşti.
- **Kısmen:** sayfa WebSearch sonucunda göründü (adres gerçek), ama WebFetch ile açılamadı (404 ya da 403) ya da açılmadı.
- gameuidatabase.com ana sayfası ve oyun sayfaları fetch'e 403 verdi (bot engeli). Oyun sayfası adresleri yalnız arama sonuçlarından geldi. Ekran filtresi bağlantıları da aynı yoldan geldi ve açılamadı.
- Behance ve ArtStation sayfaları da 403 verdi; yalnız arama sonucunda göründü.
- "Neye bakılacak" sütunları mağaza sayfası metninden ve benim oyun bilgimden; görsellere bakılmadı. Bağlantıda gözle teyit edilmeli.
- Hiçbir görsel indirilmedi, metin kopyalanmadı.

## Yön A: Askıda Menü olgun

| # | Oyun / çalışma | Bağlantı | Ekran | Neye bakılacak | Hoook'a | Durum |
|---|---|---|---|---|---|---|
| A1 | Hay Day (Supercell) | https://apps.apple.com/us/app/hay-day/id506627515 | Ana ekran, mağaza, sipariş tahtası | Ahşap tabela ve pano dili, kalın kontur, düğme basılı durumu, ikon ailesi | Tabela/pano çerçevesi mantığı alınır; çiftlik sıcaklığı ve açık gündüz paleti alınmaz. | Doğrulandı |
| A2 | Cut the Rope Remastered (ZeptoLab) | https://www.gameuidatabase.com/gameData.php?id=693 (mağaza: https://apps.apple.com/app/id1524615151) | Seçim menüsü, HUD | Ip temalı oyunda ipin menü öğesi olarak kullanımı, salınım, basit düz dolgu | İp ve düğüm detayı ile sarkma hareketi alınır; ipin oyun içi kanca ile karışmaması için ayrı kalınlık seçilir. | Kısmen |
| A3 | Stardew Valley (ConcernedApe) | https://store.steampowered.com/app/413150/Stardew_Valley/ | Envanter, mağaza, tabelalar | Ahşap panel ve çerçeve, piksel de olsa sıcak kontur dili, sekme düzeni | Panel-sekme hiyerarşisi alınır; piksel sanat alınmaz. | Doğrulandı |
| A4 | Plants vs. Zombies 2 (PopCap) | https://apps.apple.com/us/app/plants-vs-zombies-2/id597986893 | Dünya haritası, mağaza | Tabela ve tahta dili, kalın koyu kontur, düz dolgu, çizgi film yazı tipi | Çizgi film kontur kalınlığı ve tabela öğeleri alınır; çok renkli ve kalabalık mağaza düzeni alınmaz. | Kısmen |
| A5 | Cult of the Lamb (Massive Monster) | https://store.steampowered.com/app/1313140/Cult_of_the_Lamb/ | Menü, kült yönetim ekranları | Sevimli ile karanlığın karışımı, kalın kontur, afiş ve bayrak dili | Koyu kontur üstüne sevimli ton fikri alınır; kanlı ve okült temalar alınmaz. | Doğrulandı |

## Yön B: Oyuncak / çıkartma 2,5D

| # | Oyun / çalışma | Bağlantı | Ekran | Neye bakılacak | Hoook'a | Durum |
|---|---|---|---|---|---|---|
| B1 | Brawl Stars (Supercell) | https://apps.apple.com/us/app/brawl-stars/id1229016807 | Ana ekran, mağaza, sonuç | Kalın kontur ile gölgeli yuvarlak düğme, basılı durumda çökme, ikon ailesi, yazı tipi | Düğme hacmi ve tek aile ikonlar alınır; Hoook'un mat çıkartma dilinde parlaklık azaltılır. | Doğrulandı |
| B2 | Brawl Stars, ekran arşivi | https://www.gameuidatabase.com/gameData.php?id=465 | Tüm ekran türleri | Mağaza, ödül ve sonuç ekranlarını yan yana karşılaştırma | Kalıp olarak ekran sırası ve ödül açılış akışı alınır; ekran sayısı kadar öğe alınmaz. | Kısmen |
| B3 | Clash Royale (Supercell) | https://apps.apple.com/us/app/clash-royale/id1053012308 | Mağaza, sandık, sezon yolu | Altın ve mücevher ikonlarının tek çizimi, sandık hacmi, sezon şeridi | Para birimi ikonunun her yerde aynı çizimle durması alınır; sandık açma beklemesi alınmaz. | Doğrulandı |
| B4 | Royal Match (Dream Games) | https://apps.apple.com/us/app/royal-match/id1482155847 | Ana ekran, mağaza, yıldız yolu | Doygun renk, iç parlama, düğme durumları, bildirim noktaları | Düğme parlama ve basılı durum dili alınır; krallık süsü ve kalabalık teklif panelleri alınmaz. | Kısmen |
| B5 | Subway Surfers (SYBO) | https://apps.apple.com/us/app/subway-surfers/id512939461 | Ana ekran, karakter ve tahta seçimi, HUD | Tek elle oyun için büyük düğmeler, HUD sadeliği, para sayacı yeri | HUD sadeliği ve üst köşe para sayacı alınır; karakter vitrininin yoğunluğu alınmaz. | Kısmen |
| B6 | Casual mobile game shop UI/UX (Oleh Taranin, Behance) | https://www.behance.net/gallery/135214099/Casual-mobile-game-shop-UIUX-design | Mağaza | Mağaza kart ızgarası, fiyat düğmesi, etiket şeritleri | Kart ızgarası ve fiyat düğmesi yerleşimi referans alınır; renk ve ikonlar alınmaz. | Kısmen |

## Yön C: El çizimi kuyu / fener

| # | Oyun / çalışma | Bağlantı | Ekran | Neye bakılacak | Hoook'a | Durum |
|---|---|---|---|---|---|---|
| C1 | Spiritfarer (Thunder Lotus) | https://store.steampowered.com/app/972660/Spiritfarer_Farewell_Edition/ | Ana ekran, envanter | El çizimi doku, fener ve gece ışığı, sıcak ile soğuk ayrımı | Sıcak ışık halesi ve soğuk gökyüzü oranı alınır; ince ayrıntılı çizim yoğunluğu mobil için alınmaz. | Doğrulandı |
| C2 | Darkest Dungeon (Red Hook Studios) | https://store.steampowered.com/app/262060/Darkest_Dungeon/ | Meşale ışık ölçeği, kasaba menüleri | Meşale ışığının oyun mekaniği ve görsel olarak kullanımı, taş ve metal doku, kalem kontur | Işık seviyesi göstergesi fikri fenere uyarlanabilir; karamsar palet ve ağır doku alınmaz. | Doğrulandı |
| C3 | Hollow Knight (Team Cherry) | https://store.steampowered.com/app/367520/Hollow_Knight/ | Menü, harita, fener | Kare kare çizim, sönük gece paleti içinde tek sıcak odak, katmanlı arka plan | Tek sıcak odak ile geri kalanın soğuk kalması alınır; ayrıntılı boyalı arka plan alınmaz. | Doğrulandı |
| C4 | Don't Starve (Klei) | https://store.steampowered.com/app/219740/Dont_Starve/ | Menü, gece ekranı | Kalem kontur, kâğıt kesik hissi, gece-ateş ışığı yarıçapı | Fener yarıçapı dışı karanlık ve ateş çevresi yumuşak ışık alınır; gotik tuhaflık alınmaz. | Doğrulandı |
| C5 | Alto's Odyssey Remastered (Snowman) | https://apps.apple.com/us/app/altos-odyssey-remastered/id1538650027 | HUD, sonuç, biyom geçişleri | Çok sade HUD, tek renk dilimli gökyüzü gradyanı, siluet yoğun sahne | Gökyüzü gradyanı ve siluet kuyu duvarı fikri alınır; kayma hissi için gereken sonsuz yatay manzara alınmaz. | Kısmen |

## Özet

- 16 referans: Yön A 5, Yön B 6, Yön C 5.
- 9 doğrulandı (sayfa açıldı), 7 kısmen (arama sonucunda göründü, sayfa açılamadı ya da açılmadı).
- En güçlü: A, Hay Day (A1); B, Brawl Stars (B1, ekran arşivi B2 ile birlikte); C, Spiritfarer (C1).

## Ortak dersler

1. **Düğme basılı durumu:** düğme basılınca hem aşağı çöksün hem gölgesi daralsın; yalnız renk değiştirmek yetmez. Üç yönde de varsayılan, basılı ve kapalı durum ayrı çizilsin.
2. **İkon ailesi tutarlılığı:** tüm ikonlar aynı kontur kalınlığı, aynı köşe yuvarlaklığı ve aynı ışık yönüyle çizilsin; Hoook'ta ikonlar emoji gibi görünmesin.
3. **Para birimi ikonu tek çizim:** ateşböceği ikonu her ekranda ve her boyutta aynı çizimle; sayıların yanında küçültülünce okunur bir sadeleştirilmiş sürümü olsun, ama ayrı bir tasarım olmasın.
4. **Metin uzunluğu TR/EN:** Türkçe ve İngilizce uzunlukları farklı; düğmeler ve etiketler en uzun dile göre boyutlansın, yazı sığmazsa küçülmesin, kısaltılsın. Asılı etiketlerde (A) genişlik değişimi salınımı bozabilir, test edilmeli.
5. **44 px dokunma:** her dokunulur alan en az 44 px; asılı ya da salınan öğelerde dokunma alanı görselden büyük ve sabit olsun, öğe hareket etse de kaçmasın.
6. **Renk körlüğü:** durumu yalnız renkle verme; sıcak (fener) ile soğuk (gece) ayrımı aynı zamanda parlaklık farkıyla da okunsun; seçili ve kilitli durumlar şekil ya da ikonla da ayrılsın.
7. **Tek sıcak odak:** C yönündeki oyunlar, ekranda tek bir sıcak noktayı (fener, ateş) öne çıkarıyor; Hoook'ta bu nokta düğme ya da ödül olabilir, her yerde ışık olmasın.
8. **Yoğunluk bütçesi:** mağaza ekranlarında (B4, B6) öğe sayısı hızla artıyor; Hoook'ta tek ekranda en çok bir ana vurgu ve ikincil sıra sınırı konsun.
