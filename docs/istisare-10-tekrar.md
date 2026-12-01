# İstişare 10 · Tekrar hissi ve düşen engel (30/11/2026, kararlar 01/12)

> Törehan'ın sorusu (30/11): "Oyunda çok tekrar var hissettiriyor, bölümlerin yeni başarma hissi yok, bir yerden sonra sıkılınabilir." Düşen engel fikri **kesin değil**; istişare ve testten sonra onaylanırsa gelir. Gelirse oyunun başında değil, sonraki bölümlerde. Kararlar en altta (Törehan, 01/12/2026); henüz kod yazılmadı.

## 1 · Sorun nerede?

Her bölüm aynı döngüyle bitiyor: sol-sağ bas, tepeye çık, yıldız al. Mekanikler değişiyor ama **bitiş anı** ve **ödül anı** hep aynı. Oyuncu "yeni bir şey başardım" demiyor, çünkü:
- Bölüm sonu her yerde aynı sonuç kartı.
- Nadir, beklenmedik bir an yok (her şey tarifte, her bölümde aynı yoğunlukta).
- İlerleme haritada sayı olarak görünüyor; kuyuda iz bırakmıyor.

## 2 · Oyunu değiştirmeyen, gözle görülen, tatmin eden öneriler

Hepsi oynanış çekirdeğini (nişan, hız, su) değiştirmez. Önerilen sıra:

| # | Öneri | Ne görülür | Etki | Bedel |
|---|---|---|---|---|
| 1 | **Altın ateşböceği** | Bazı bölümlerde (ör. her 4–5 bölümde bir, tarifte sabit) riskli bir köşede tek parlak ateşböceği. Alınınca kısa parıltı ve ses, +5. | "Bu bölümde bir sır vardı" hissi; tekrar oynatma nedeni. | Küçük ekonomi etkisi (⚑ Törehan). Rastgele sayı çekmez. |
| 2 | **Akış kademeleri** | Akış x5, x10, x15'te ekran kenarında ışık halkası, sesin perdesi bir basamak yükselir, Çıra'nın izi kalınlaşır. | Ustalık anı görünür olur; ödül sayıdan hisse geçer. | Yalnız çizim ve ses. |
| 3 | **Bölge bitişi sahnesi** | Bölgenin son bölümünde (18, 36, 60, 83) Çıra tepeye çıkınca kısa bir sahne: fener yanar, haritada o bölgenin bütün fenerleri sırayla tutuşur. | "Bir bölüm bitti" değil, "bir yer bitti" hissi. | Yalnız görüntü; 3 sn, geçilebilir. |
| 4 | **Kuyuda iz** | Geçilen her bölüm, haritada duvara küçük kalıcı bir iz bırakır (tebeşir çentiği, Kusursuz'da yıldız çentiği). | İlerleme göze görünür birikir. | Yalnız harita çizimi. |
| 5 | **Bitiş çeşitliliği** | Son halkaya tutunuş bölgeye göre değişir: Taş'ta kova sallanır, Maden'de vagon zili, Kristal'de kristal çınlar, Kule'de çan. | Aynı an her bölgede farklı ses ve görüntü. | Ses ve küçük animasyon. |
| 6 | **Ateşböceği yağmuru** | Her bölgede bir "nefes" bölümü: tehlikesi az, ateşböceği çok, toplama sesi ritimli. | Zor bölümlerin arasında rahatlama ve tatmin. | Tarif değişikliği; bölüm numarası değişmez. Ekonomi (⚑). |

Ölçüm: anonim ölçüm (`ONLINE.olay`) bölüm başına geçiş, ölüm ve yarıda bırakma sayılarını zaten topluyor (`node tools/olcum-rapor.js`); öneriler girmeden önce ve sonra karşılaştırılır.

## 3 · Düşen engel (Törehan'ın fikri)

**Dikkat:** Kalıcı kararlarda "Zorluk yok: diken ve taş yok, tek tehlike su" yazıyor. Düşen engel öldürmüyor ama yeni bir tehdit; bu kuralı Törehan açıkça değiştirmeli (⚑).

**Önerilen biçim: sarkıt.**
- **Haber verme:** Bir halkanın üstündeki tavanda sarkıt titrer, halkanın üstüne gölge düşer ve küçük bir ünlem ikonu çıkar. Düşmeden en az **0,8–1 sn** önce (tepki süresinden uzun).
- **Etki:** Çıra o halkadaysa sarkıt halkayı sarsar, ip kopar, Çıra düşer. Yanma yok; düştüğü yerden yeniden tutunabilir. Tehlike yine sudur.
- **Karşı hamle:** Sarkıt düşmeden diğer halkaya geçmek. Ustalık payı: sarkıt düşerken tam zamanında bırakırsan sarsıntı seni yukarı iter (TAM bırakış gibi küçük itiş).
- **Benzerlik uyarısı:** Kor halka (1,5 sn sonra söner ve bırakır) zaten "süreli halka" hissini veriyor. Sarkıtın farkı yukarıdan haber vermesi ve itiş ödülü olmalı; yoksa tekrar olur.

**Nerede?** Oyunun başında değil:
1. **Önce Günlük Kuyu'da deneme kuralı olarak** ("Sarkıt günü"). Günlük Kuyu'nun gün kuralı sistemi hazır; Hikâye'ye dokunmaz, geri almak kolay. Yeni günden itibaren girer, eski tohumlar aynı kalır.
2. Beğenilirse **ilk kuyu paketinde** (yüzen halkadan sonra) öğretici bölümle. Bölüm numaraları kalıcı, araya bölüm girmez.

**Test ölçütleri** (onaydan önce):
- `node tools/hata.js`: hatasız oyuncu hiç yanmamalı.
- `node tools/nisan.js`: kurala aykırı 0.
- `node tools/spam.js`: spam avantajı artmamalı.
- Telefon oturumu: haber verme 375 px'te görülüyor mu, "haksızlık" hissi var mı?

## 4 · Önerim

Önce **1, 2 ve 3** (altın ateşböceği, akış kademeleri, bölge bitişi): az iş, oynanışı değiştirmez, tekrar hissine doğrudan dokunur. Sarkıt ayrı bir deneme olarak Günlük Kuyu kuralı biçiminde, Törehan'ın "taş yok" kuralını gevşetme kararından sonra.

## Kararlar (Törehan)

- [x] **Yapılacak öneriler:** 1 altın ateşböceği, 2 akış kademeleri, 3 bölge bitişi sahnesi, 4 + 5 kuyuda iz ve bölgeye göre bitiş sesi. (6 ateşböceği yağmuru şimdilik yok.)
- [x] **Altın ateşböceği ödülü: +5 ateşböceği.** Ekonomi ölçümü (`tools/ekonomi-olcum.js`) uygulamadan sonra yeniden yapılır.
- [x] **Sarkıt: Günlük Kuyu'da denenir.** "Diken ve taş yok" kuralı yalnız sarkıt için gevşer: öldürmez, haber verir (≥0,8 sn), karşı hamlesi var, tehlike yine su. Önce Günlük Kuyu'da "Sarkıt günü" kuralı (yeni günden itibaren, eski tohumlar aynı); Hikâye'ye dokunmaz. Beğenilirse ilk kuyu paketine öğretici bölümle girer.
- [x] Tasarım yaklaşımı onaylandı (01/12). Ad: **kraliçe ateşböceği** ("altın" zincirde kullanılıyor). Sıra: akış kademeleri → kraliçe → iz ve bitiş sesi → harita tutuşması.

## Uygulama
- ✅ v0.99.19: akış kademeleri (Hikâye'de hedefin yarısı / hedef / 1,5 katı; hedefe varış anı) ve kraliçe ateşböceği (19'dan itibaren her 4 bölümde bir, ikinci yolculukta 102'den; +5 bir kez).
- ✅ v0.99.20: bölgeye göre bitiş sesi, haritada altın halka (3 yıldız) ve bölge feneri, bölge ilk kez bitince harita tutuşması.
- ✅ v0.99.21: sarkıt denemesi, yalnız `?kural=sarkit` (gerçek Günlük, hak, sıralama, ödül, ölçüm etkilenmez). Sabit 4 sn ritim (2 sn bekle, 1 sn uyarı, düşüş, yeniden oluşma), her ~6 ana halkada bir, ilk ~10 düğümden sonra; yalnız asılıysan ipi koparır, son 0,3 sn kıl payı = halka ustalığı. `node tools/sarkit-test.js`: hatasız dikkatli oyuncu 0 yanma; kör ama yeniden basan oyuncu ~5 çarpma/koşu, 0 yanma.
- [x] Karar (Törehan 01/12): "sarkıt kötü değil, şimdilik Günlük'te kalsın". ✅ v0.99.22: 02/12/2026'dan itibaren Günlük kural sırasında (yedi kural), tanıtım kartı. Ritim ve sıklık şimdilik aynı.
- Karşılaştırma testi: adrese `?i10=0` eklenince yenilikler kapanır. Geri dönüş etiketi: `geri-donus-v0.99.18` (İstişare 10'dan hemen önce).

- [x] **Karar (Törehan 01/12, v0.99.27):** "Sarkıt çok beğenilmedi, kullanışlı değil; daha ilerisi için karar olarak kalsın." Günlük kural sırasından çıktı (02/12 hiç gelmeden geri alındı). Kod, tanıtım kartı ve `?kural=sarkit` deneme modu duruyor; ileride yeniden konuşulursa bir tarihten itibaren sıraya eklenir. Diğer yenilikler (akış kademeleri, kraliçe, iz, bitiş sesi, harita tutuşması, yazı yerine his, büyüyen alev) beğenildi.
