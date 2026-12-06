# İki yol: Kuyu ve Sarnıç (arayüz yaklaşımı, onaylandı 06/12; v0.99.51'de uygulandı)

Aşama 2 kararı (Fable, 06/12): 83'ü bitiren Sarnıç'a girer. İkinci yolculuk (84–166) ve Sarnıç (167–206) yan yana iki yoldur, her biri kendi içinde sıralı. Bu belge iki yolun ana ekranda ("dokun ve başla") ve haritada nasıl göründüğünü anlatır. Kod yazılmadı; taslak yalnız ekran görüntüsü içindir (`docs/sarnic/iki-yol-taslak.js`, oyunun konsolunda çalışır, oyuna yüklenmez).

Ekranlar `docs/sarnic/ekran/` içinde, her durum 360, 375, 390 ve 430 genişlikte:

| Durum | Dosya |
|---|---|
| Ana ekran, iki yol açık, etkin yol Kuyu | `iki-yol-ana-*.jpg` |
| Ana ekran, etkin yol Sarnıç | `iki-yol-ana-sarnic-*.jpg` |
| Harita, 83'ten önce (Sarnıç kilitli, "Sarnıç'a 3 bölüm") | `iki-yol-kilit-*.jpg` |
| Harita, Sarnıç sekmesi | `iki-yol-sarnic-*.jpg` |

## 1 · Temel kural: etkin yol

- Kayıtta tek alan: `save.yol` = `'kuyu'` ya da `'sarnic'`. OYNA ve "dokun ve başla" her zaman etkin yolun sıradaki bölümünü açar.
- Etkin yol iki yoldan değişir: ana ekrandaki yol çipi ya da haritada bir yolun halkasına dokunup oynamak.
- Bir yol bitince etkin yol öbürüne geçer ve yol çipi kalkar. İki yol da bitince bugünkü davranış sürer.
- Sıralı ilerleme her yolda ayrı: `acikMi(n)` Sarnıç için "83 geçildi ve n−1 geçildi" olur (167 için yalnız 83).

## 2 · Ana ekran (dokun ve başla)

- **OYNA etiketi:** alt satırda etkin yolun bölümü yazar ("170. bölüm · Sarnıç Ağzı"). Etkin yol Sarnıç'sa OYNA turkuaz olur (`--s-su` #2fb3a6), Kuyu'daysa bugünkü turuncu kalır. Oyuncu neye basacağını renkten de anlar.
- **Bölüm çipi (krem):** etkin yolun bölgesi ve ilerlemesi ("Sarnıç Ağzı · 3/10", hedef noktaları, "harita ›"). Dokununca harita etkin yolun sekmesinde açılır.
- **Yol çipi (yeni):** OYNA'nın altında, bölüm çipinin sağında, OYNA'ya iple asılı küçük etiket. Öbür yolun adını ve sıradaki bölümünü gösterir ("⇄ Sarnıç 170" ya da "⇄ Kuyu 92"). Rengi o yolun rengidir (Sarnıç turkuaz, Kuyu tahta). Boyut 64 × ≥50 px. Dokununca yalnız etkin yol değişir, oyun başlamaz; OYNA ve çipler bir kez salınır (büyüme yok).
- Sarnıç ilk açıldığında çipte pembe "Yeni" rozeti durur; ilk Sarnıç bölümü oynanınca kalkar.
- Yol çipi yalnız iki yol da açıkken görünür. 83'ten önce ve bir yol bitince yoktur, ana ekran bugünkü gibi kalır.
- Bölüm çipiyle yol çipi birlikte OYNA'nın altına sığsın diye ikili 29 px sola kayar. İki ip de OYNA'nın alt kenarından iner. 360 × 640'ta "Başlamak için dokun" yazısıyla çakışma yok (ekranlarda).

## 3 · Harita

- **İki sekme:** kirişteki "Hikâye" tabelasının yerine iki asılı etiket: "Kuyu" ve "Sarnıç" (`role="tablist"`). Etkin olan biraz daha aşağı sarkar ve renklenir (Kuyu krem, Sarnıç turkuaz); öbürü soluk tahta rengindedir. Her biri en az 44 px yüksek.
- **Yıldızlar sekmelere taşınır:** bugünkü "40/498" çipi kalkar. Her sekmenin alt satırı o yolun yıldızını gösterir ("★ 212/498", "★ 6/120"). Kirişte iki sekme, yıldız çipi ve Liste 360 px'e birlikte sığmıyordu; yıldız sayısı da artık yola göre anlamlı. Bu, çalışan bir öğenin yerini değiştirir, onayına sunuyorum (soru 3).
- **83'ten önce:** Sarnıç sekmesi gri ve kilitli, alt satırda "83. bölümde". Dokununca Kuyu haritası 83. halkaya kayar ve oradaki açılış tabelası bir kez salınır (yakınlaşma yok).
- **Sarnıç haritası:** aynı ip ve halka bileşeni; duvar turkuaz-yeşil, kısım kirişleri koyu turkuaz, ilk kısım tabelası turkuaz. Dört kısım tabelası: Sarnıç Ağzı 167–176, Taş Kemerler 177–186, Su Kanalları 187–196, Büyük Havuz 197–206 (her biri "· 6/30★"). 200 altın zincir bölümü, 206 final halkası (büyük halka). "Sıradaki" etiketi, Çıra, "Sıradakine dön" ve perde (karanlık) bugünkü gibi çalışır.
- **Liste** etkin sekmenin bölümlerini listeler. Android geri tuşu iki sekmede de ana ekrana döner (bugünkü gibi).

## 4 · Açılış yolu dili Sarnıç'ta

- `ACILIS` listesine `{ id: 'sarnic', n: 83 }` eklenir. Rozet: turkuaz damla (Ranked'teki VS'nin yerinde).
- Haritada kiriş altındaki hap: "Sarnıç'a N bölüm" (son 3 bölümde sarı, sarıya döndüğü ilk görüşte bir kez salınır). Ranked açılmadan önce hap yine en yakın açılışı (Ranked) gösterir; Sarnıç sırası 36'dan sonra gelir.
- 83. halkanın yanında asılı tabela: "Sarnıç · 83. bölüm" (kilitliyken gri).
- Sonuç kartında satır: "Sarnıç'a N bölüm kaldı"; 83 ilk geçilince yeşil "Sarnıç açıldı!".
- **Fark:** bugün kademe "hepsi" olan eski kayıtlarda (ilerlemesi olan oyuncular) açılış yolu hiç görünmüyor. Sarnıç herkes için yeni olduğundan hap, tabela ve sonuç satırı kademeden bağımsız gösterilir. 83'ü çoktan geçmiş oyuncuya Sarnıç doğrudan açık gelir, yol çipinde "Yeni" rozeti olur.

## 5 · Yayın kilidi

`SARNIC_YAYIN` false iken sekmeler, yol çipi ve Sarnıç açılış yolu hiç görünmez; arayüz bugünkü gibi kalır. Seçenek olarak "Yakında" yazılı kilitli bir sekme de olabilir. Önerim gizli kalması: yarım içerik göstermemek için.

## 6 · Durumlar

| Durum | Görünüş |
|---|---|
| 1–82, Sarnıç kapalı | Ana ekran bugünkü gibi; haritada Sarnıç sekmesi kilitli; Ranked'ten sonra "Sarnıç'a N bölüm" hap |
| 83 geçildi | Sonuç kartında "Sarnıç açıldı!"; yol çipi "Yeni" ile çıkar; etkin yol Kuyu kalır (soru 1) |
| İki yol açık | Yol çipi görünür; OYNA etkin yolun rengini alır |
| Sarnıç bitti (206) | Final kartı; yol çipi kalkar; etkin yol Kuyu |
| İkinci yolculuk bitti, Sarnıç sürüyor | Etkin yol Sarnıç; yol çipi kalkar |
| İkisi de bitti | Bugünkü "hepsi bitti" davranışı |

## 7 · Kararlar (Törehan ve Fable, 06/12)

Yaklaşım taslaklardaki hâliyle onaylandı.
1. 83 geçilince etkin yol **Sarnıç** olur (Törehan): OYNA 167'yi açar, İkinci yolculuk yol çipinde bekler. 83'ü zaten geçmiş eski kayıtta etkin yol değişmez; Sarnıç çipi "Yeni" rozetiyle ve bir kez açılış kartıyla duyurulur.
2. Sarnıç etkinken OYNA turkuaz (Törehan).
3. Yıldız çipi sekmelerin alt satırına taşınır.
4. Yayından önce sekme, çip ve hap gizli.
5. Sarnıç açılış yolu kademe "hepsi" kayıtlarda da görünür.

Sıra: imza bölümleri (v0.99.49) → iki yol arayüzü → kalan bölümler. Teslimde dört boyutta gerçek görüntü ve telefon listesi.

## 8 · Sorular (yanıtlandı, §7)

1. 83 geçilince etkin yol ne olsun? **Öneri:** Kuyu kalsın (84 "İkinci yolculuk" akışı bozulmaz), Sarnıç yol çipinde "Yeni" ile beklesin. Seçenek: otomatik Sarnıç'a geçsin.
2. Etkin yol Sarnıç'ken OYNA turkuaz olsun mu? **Öneri:** evet. Seçenek: her zaman turuncu, yalnız alt satır değişsin.
3. Yıldız çipi sekmelere taşınsın mı? **Öneri:** evet (360 px'te başka yolu yok; Liste'yi simgeye çevirmek öbür seçenek).
4. Yayından önce Sarnıç sekmesi gizli mi, "Yakında" mı? **Öneri:** gizli.

## 9 · Uygulama (v0.99.51)

§7 kararlarıyla uygulandı; yayında gizli (`game.js` → `SARNIC_YAYIN`, deneme `?sarnic=1`). Gerçek ekranlar `docs/sarnic/ekran/`:

| Durum | Dosya |
|---|---|
| Harita, 83'ten önce (Sarnıç kilitli, "Sarnıç'a 3 bölüm"), 360 | `uyg-harita-kilit-360.jpg` |
| Ana ekran, iki yol, etkin Kuyu, "Yeni", 360 ve 375 | `uyg-ana-iki-360.jpg`, `uyg-ana-iki-375.jpg` |
| Ana ekran, etkin Sarnıç (OYNA turkuaz), 390 | `uyg-ana-sarnic-390.jpg` |
| Harita, Sarnıç sekmesi, 430 | `uyg-harita-sarnic-430.jpg` |

Taslaktan farklar: kilitli sekmeye dokunmak kısa bir bildirim de gösterir ("Sarnıç 83. bölümü geçince açılır"); tek seferlik açılış kartı üstte pencere (günlük giriş, Ranked hediyesi) varken bekler. Liste, haritanın sekmesindeki yolu gösterir. Tarifli 25 bölüm gelene dek (v0.99.52) imza olmayan Sarnıç numaraları önceki imza bölümünün kopyası, adı "Yapım aşamasında".
