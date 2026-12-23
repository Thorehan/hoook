# Askıda takımı (Görev 66, v0.99.148, yalnız `?takim=1`)

Törehan 23/12'de vitrindeki B yönünü seçti (`vitrin/pencere-takimi.html`): arayüz oyunun halkası, kancası ve ipiyle kurulur. Kod `js/takim.js`, `css/takim.css`; anahtar `js/gorunum.js`; test `tools/takim-test.js`.

## Parçalar
- **Nesneler:** `--tk-halka` (bakır), `--tk-halka-tam` (altın, "TAM"), `--tk-halka-kul` (sönmüş), `--tk-kanca`, `--tk-ip`. Koşudaki ölçü ve renkler.
- **Zemin:** Fener'in koyu mat zemini aynı kalır. Ahşap koyu tutulur ve ışığı Fener gibi üstten alır; iki dil böyle yan yana durur.
- **Pencere:** ortada iki halkadan asılı krem başlık levhası, sağ üstte bakır kapatma halkası (54 px), gövde ahşap levha, düğmeler levhanın koyu alt şeridinde.
- **Düğme:** birincil sağda, sığmazsa en altta; ikincil solda. Tehlikeli eylem kızıldır ve birincil olamaz: silmede ve yedek yüklemede birincil "Vazgeç"tir. Kuralı `KuyuTakim.duzen` uygular.
- **Anahtar:** kanca karşı halkaya geçer, ip gerilir, halka altına döner. Ses, müzik ve titreşim kirişten sarkan üç büyük halkadır; kapalıyken ip kopar, halka kül rengi olur.
- **Satır:** iki ipe asılı tek levhada, ince ayraçlarla. Halka ve perçin satırlarda yok.
- **Kapatma:** halka ve geri tuşu her zaman; karartmaya dokunmak yalnız kaybedecek bir şey yoksa (harcama, silme, yazılmış yedek kodu ve kayıt seçimi dışında).
- **Hareket:** açılışta tek küçük salınım; basınca iner. Az harekette yalnız solma. Yeni ses yok.

## Yeni pencere giydirmek
`js/takim.js` → `PEN` listesine kimliği ve kapatma yolunu ekle; `pencereAc` her açılışta `KuyuTakim.donat` çağırır. Düğme sınıfları: `ana` birincil, `metin-btn` vazgeç, `hs-tehlike` tehlikeli.

## Önerilen sıra (Törehan'ın Dilim 1 tepkisine göre)
2. Onay, bilgi ve video pencereleri; ilk giriş (dil, ad).
3. Ödül: günlük giriş, kutu, altın, sezon sonu, Ranked açıldı.
4. Profil, İstatistikler, Görevler ve pass sayfaları.
5. Market ve Koleksiyon'un ürün sayfası, bölüm sayfası.
6. Yarışma, Kapışma ve arkadaş odası pencereleri.
