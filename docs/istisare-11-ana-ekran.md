# İstişare 11 · Kapışma ana ekran girişi ve altın arayüzü (yaklaşım)

> Durum: **onaylandı ve v0.99.35'te uygulandı** (05/12/2026); etiket rozetleri sığmadığı için yedek seçenek (VS + ad + 1v1). Önceki durum: Taslak: `docs/istisare-11/ana-ekran-taslak.html` (tarayıcıda aç; üç durum, dört ekran boyutu, altın örnekleri). Onay gelene kadar Kapışma menüye bağlanmaz, altın görünmez (`?altin=1` ile deneme).
> Kararlar (Törehan 05/12): giriş ana ekranda; ana ekran aşırı kalabalık olmasın; sıradan 5., ranked 10. bölümden sonra; 5–10 arasında ranked kilitli görünür.

## 1 · Kapışma ana ekranda nerede

**Öneri A (seçtiğim): sağ sütunda Sıralama etiketinin yerine Kapışma etiketi.**

- Bugün ana ekranda dört asılı etiket var: solda Günlük ve Bugün (görevler), sağda Haftalık ve Sıralama. Sıralama etiketi Yarışma sekmesinin kendisini açar (v0.89'dan beri Yarışma sekmesi = Sıralama); yani alt çubukta bir dokunuşla zaten ulaşılan sayfanın ikinci kısayolu.
- Kapışma onun yerine gelir: kırmızı etiket, üstünde beyaz "VS" plakası, altında iki küçük rozet: **Sıradan** ve **Ranked (sikke 10)**. Etiket sayısı 4'te kalır, OYNA'nın yeri, boyu ve rengi değişmez; Kapışma etiketi diğer etiketlerle aynı boyda (OYNA'dan küçük, öncelik OYNA'da).
- Sıralama tablosu Yarışma sekmesinde kalır (sonuç kartındaki "Tam tablo ›" de oraya gider). Hiçbir özellik kalkmaz, yalnız ana ekrandaki ikinci kısayol Kapışma'ya geçer.

Düşündüğüm, seçmediğim:
- **B · OYNA'nın altına ikinci büyük düğme:** OYNA ile yarışır, Hikâye'nin önceliği bulanır.
- **C · Beşinci etiket:** 360 × 640'ta sağ sütun OYNA'ya iner, kalabalık.
- **D · OYNA'nın yanına küçük yuvarlak VS rozeti:** 44 px dokunma alanı OYNA'ya çok yakın kalır, yanlış dokunuş riski.

## 2 · Üç durum

| Durum | Ana ekran |
|---|---|
| **5. bölümden önce** | Bugünkü gibi; Kapışma etiketi yok (yer kaplamaz). |
| **5–10 arası** | Kapışma etiketi açık: rozetler "Sıradan" + kilitli Ranked (asma kilit). İlk göründüğü gün etiketin yanında küçük "Yeni: Kapışma!" baloncuğu ve pembe nokta (bugünkü yeni sistem rozeti). Günlük ve Haftalık kilitli görünüşte kalır (10'da açılır). Sıralama etiketi bu dönemde zaten anlamsız (Günlük/Haftalık kilitli). |
| **10. bölümden sonra** | Ranked rozeti açılır (sikke 10). İlk kez açılınca tek seferlik kart: "Ranked açıldı · hediye 30 altın"; sikke üst şeritteki yeni altın hapına uçar. |

- Kademeli açılış: `screens.js` → `ACILIS` listesine `kapisma` (5) ve `ranked` (10); `ozElemanlar()` listesine eklenir. İlerlemesi olan eski kayıtlarda ikisi de açık.

## 3 · Etikete dokununca

- Alttan kayan sayfa: üstte iki geniş asılı düğme, **Sıradan · ücretsiz** (yeşil) ve **Ranked** (kırmızı, sikke 10 rozeti). Sıradan'a basınca onaylı mod seçimi (§3 arayüz belgesi) aynı sayfada kayarak açılır; Ranked doğrudan "Rakip aranıyor".
- 5–10 arasında Ranked soluk: "10. bölümü geçince açılır".
- Android geri tuşu sayfayı kapatır.

## 4 · Yarışma sekmesinde de giriş? (öneri: evet, ikincil)

- Yarışma sekmesinin üstüne dar bir Kapışma şeridi: Görev 3'ten sonra rank rozeti, kademe ilerleme çubuğu, deneme sezonu etiketi ve "Ranked oyna". Aynı alt sayfayı açar.
- Ana ekran hızlı giriş, Yarışma sekmesi rank ve sezon bilgisinin yeri. Şimdilik (Görev 3'e dek) şeritte yalnız iki düğme.

## 5 · Ekran boyutları

- 360 × 640: etiketler 84 → 76 px, OYNA kartı biraz kısalır, "Başlamak için dokun" yazısı gizlenir (bugünkü davranış). Üst şeritte altın hapı eklenince ad hapında yalnız yüz kalır, ateşböceği hapındaki "+" gizlenir (Market'e alt çubuktan gidilir).
- 375 × 667, 390 × 844, 430 × 932: bugünkü yerleşim, yalnız sağ alt etiket değişir.
- Dokunma alanı her boyutta ≥ 44 px (etiket 76 × ~90 px).

## 6 · Altın arayüzü (Görev 2)

- **Sayaç:** üst şeritte ateşböceği hapının sağında altın hapı (sikke + sayı, "+" yok). Ranked açılınca görünür. Dokununca küçük kart: altının ne işe yaradığı, nereden geldiği, bugün kaç/10.
- **Altın taşıyan ateşböceği:** ateşböceğinin sağ üstünde küçük asılı sikke (sarı-turuncu, kenarlı). Kraliçeyle karışmaz: kraliçe büyük, mor ışıklı ve taçlı. Halkadaki ateşböceğinde sikke halkanın sağ üstünde. Zincir (parlak zincir) ve kraliçe ateşböcekleri altın taşımaz.
- **Alma anı:** ateşböceği sesinin üstüne kısa iki notalı tını, 8 küçük altın kıvılcım; yazı yok (tırmanırken büyük yazı yok kuralı). Sikkenin sayaca uçuşu koşu bitince (ödeme anı).
- **Sonuç kartı:** "Altın +3" satırı ve altında soluk "Bugün altın 7/10". Tavan dolunca: "Bugünkü altın tamam (10/10) · yarın yine"; o günün kalan koşularında sikkeler çizilmez.
- **Ranked ücreti ve pot:** maç kartında iki oyuncu kartının arasında "10 + 10" sikke yığını; geri sayım bitince ücret kesilir ve ortada "Kazanan 17" kalır (3 kuyuya gider, küçük yazı). Rakip bulunmazsa ya da vazgeçilirse kesilmez. Sonuç kartında kazanınca "+17 altın" (sikke sayaca uçar), kaybedince soluk "−10".
- **Yetersiz altın:** Ranked düğmesi açık kalır; basınca kart: "Ranked için N altın daha gerek." Altında üç yönlendirme: Günlük Kuyu (altının ana kaynağı), Hikâye, Sıradan kapışma (her zaman ücretsiz).
- **Günlük tavan bilgisi:** sayaç kartında ve sonuç kartında "bugün N/10"; Günlük Kuyu kartında küçük "altın · bugün N/10" satırı (Günlük ana kaynak olduğu için).
