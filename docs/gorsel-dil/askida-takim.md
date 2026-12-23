# Askıda takımı (Görev 66, v0.99.148–152, yalnız `?takim=1`)

Törehan 23/12'de vitrindeki B yönünü seçti (`vitrin/pencere-takimi.html`): arayüz oyunun halkası, kancası ve ipiyle kurulur. Kod `js/takim.js`, `css/takim.css`; anahtar `js/gorunum.js`; test `tools/takim-test.js`.

## Parçalar
- **Nesneler:** `--tk-halka` (bakır), `--tk-halka-tam` (altın, "TAM"), `--tk-halka-kul` (sönmüş), `--tk-kanca`, `--tk-ip`. Koşudaki ölçü ve renkler.
- **Halka iki ölçüde:** *asan halka* (`--tk-halka`) koşudaki orandadır ve içine hiçbir şey konmaz. *Geniş halka* (`--tk-genis`, `-tam`, `-kul`) içinde işaret taşır; kenarı incedir. Üç büyük tuşun halkası (`--tk-tus`, `-kul`) da geniştir ama kenarı koşudaki kalınlığa yakındır.
- **Zemin:** Fener'in koyu mat zemini aynı kalır. Ahşap koyu tutulur ve ışığı Fener gibi üstten alır; iki dil böyle yan yana durur.
- **Pencere:** ortada iki halkadan asılı krem başlık levhası, sağ üstte bakır kapatma halkası (54 px), gövde ahşap levha, düğmeler levhanın koyu alt şeridinde.
- **Düğme:** birincil sağda, sığmazsa en altta; ikincil solda. Tehlikeli eylem kızıldır ve birincil olamaz: silmede ve yedek yüklemede birincil "Vazgeç"tir. Kuralı `KuyuTakim.duzen` uygular.
- **Anahtar:** kanca karşı halkaya geçer, ip gerilir, halka altına döner. Ses, müzik ve titreşim kirişten sarkan üç büyük halkadır. Kapalıyken ip kopar, halka düşüp eğilir, kül rengi olur ve simgenin üstü çizilir.
- **Satır:** iki ipe asılı tek levhada, ince ayraçlarla. Halka ve perçin satırlarda yok.
- **Kapatma:** halka ve geri tuşu her zaman; karartmaya dokunmak yalnız kaybedecek bir şey yoksa (harcama, silme, yazılmış yedek kodu ve kayıt seçimi dışında).
- **Hareket:** açılışta tek küçük salınım; basınca iner. Az harekette yalnız solma. Yeni ses yok.

## Simge ve iç boşluk kuralı (Törehan 23/12: "ikonlar halkanın içine sığmıyor gibi")
İşaret, halkanın iç boşluğunun **en çok %60'ı** olur, ortada durur ve kenara değmez. Dokunma alanı en az 44 px. `tools/takim-test.js` css'ten ölçer.

| Yer | Halka | İç boşluk | İşaret | Oran |
|---|---|---|---|---|
| Kapatma ve geri | 54 px geniş | 34,3 px | 20 px | %58 |
| Anahtardaki kanca | 40 px geniş | 25,4 px | 15 px | %59 |
| Dil seçimindeki kor | 42 px geniş | 26,7 px | 15,6 px | %58 |
| Ses, müzik, titreşim | 92 px (düğme 84 px) | 52 px | 31 px | %60 |
| Video sayacı ve onayı | 108 px | 61 / 69 px | 32 / 38 px | %52 / %55 |
| Yenileme noktası | 26 px geniş | 16,5 px | 9,6 px | %58 |
| Ödül halkası | 108 px geniş | 68,7 px | 40 px | %58 |
| Bugünün ödülü | 76 px geniş | 48,3 px | 28 px | %58 |
| Gün halkası | 56 px geniş | 35,6 px | 20 px | %56 |

- Geniş halkanın iç boşluğu çapın %64'ü (yarıçap 11, dış çizgi 4,2); asan halkanınki %41 (9 ve 6,4). Geniş halka bu yüzden koşudaki halkadan ince durur.
- Üç tuşta geniş halka seçildi (Törehan 23/12, son karar; v0.99.149'daki asılı levha seçilmedi). Halka 84'ten 92 px'e çıktı: kenarı 18 px, koşudaki oranla 19 px olurdu; iç boşluk çapın %56'sı. Halka düğmenin dışına taşar, satır yüksekliği değişmez. Levha karşılaştırma için vitrinde: `vitrin/pencere-takimi.html?yon=b&tus=levha`.
- Açık ve kapalı yalnız renkle ayrılmaz: ip, eğim ve çizgi de değişir; anahtarda kanca yer değiştirir.

## Kararlar (Fable, 23/12)
- Uzun ayar açıklamaları Dilim 2'de bilgi penceresine taşınır, satırda en çok bir kısa satır kalır. Anonim istatistik metni kısaltılmaz, tek dokunuşla tamamı açılır.
- İki ana düğmeli pencerede ayrı "Vazgeç" yok; köşe halkası, geri tuşu ve Esc kapatır.
- Karartma; harcama, silme, kayıt seçimi ve elle yazılan yedek kodunda kapatmaz, ötekilerde kapatır.

## Dilim 2 (v0.99.151)
- **Bilgi penceresi:** adının yanında küçük "i" olan satırda ada dokununca açıklama açılır, anahtara dokununca ayar değişir. Metin `index.html`'deki açıklamanın kendisidir, kısaltılmaz. Ses, Müzik, Titreşim ve Dil'in açıklaması yok: adı yetiyor.
- **Deneme hakkı:** birincil "Video izle"; video kalmayınca tek düğme "Hikâye'ye devam" birincil olur. Yenilemeler küçük geniş halkalarda birikir.
- **Video:** süren videoda "Vazgeç (ödül yok)" görünür kalır, köşe halkası aynı işi yapar, karartma kapatmaz (yanlış dokunuş ödülü yakmasın). Bitince ve "reklam yok"ta karartma da kapatır.
- **İlk giriş:** dil ve ad aynı askıda; kapatma halkası yok, çünkü bu adım geçilmez. "Misafir olarak oyna" tek birincildir, Google (açıksa) üstünde ikincildir.
- **Kapalı Ses:** ayrı, daha büyük gövdeli hoparlör; üstündeki çizgi inceldi (4 → 3 px), üç tuşta da aynı.
- **Az hareket:** pencereler yalnız solar, ilk giriş hareketsiz açılır, anahtarlar geçişsiz değişir (ekranda bakıldı).

## Dilim 3 (v0.99.152): ödül
- **Ödül halkası:** ödül başlık levhasından kısa bir ipe asılı altın halkada gelir, arkasında durağan fener ışığı. Konfeti, savrulan parça ve büyüme yok. Miktar pencerenin en büyük yazısı (32 px; sezon listesinde 28).
- **Günlük giriş:** günler iki ipe asılı halkalar. Alınan bakır ve tikli, bugün altın ve ışıklı, gelecek kül rengi. "Al" birincil, "Video izle" ikincil.
- **Kutu:** ipte bir kez sallanır, solar; yerine eşya iki ipe asılı levhada ya da ateşböceği halkada belirir. Kapalı kutuda köşe halkası ve geri tuşu önce kutuyu açar, içindeki görülmeden kapanmaz.
- **Altın ve sezon sonu:** hediye halkada; sezonda en iyi kademeden yenisine oyunun kancası gösterir.
- **Karartma ödül penceresini kapatmaz.** Üst şeritteki sikkeden açılan altın bilgisi ödül değildir, orada kapatır. Ödülün ne zaman ve ne kadar verildiği `js/screens.js`'te, değişmedi.
- **Uzun pencere:** giriş ve sezonda içerik kayar, düğme şeridi altta tutunur.
- **Sezon basamağı** etiketi aynı ahşap levha, iki ipten iner.
- Bölüm, yıldız, sandık ve görev ödülünün ayrı penceresi yok: sonuç kartı ve bildirim yazısıyla gelir.
- Stil notu: `:is(::before, ::after)` geçersizdir, tarayıcı kuralın tamamını atar; iki seçici yaz (test yakalar).

## Yeni pencere giydirmek
`js/takim.js` → `PEN` listesine kimliği ve kapatma yolunu ekle; `pencereAc` her açılışta `KuyuTakim.donat` çağırır. `esc: true`, pencerenin kendi Esc'i yoksa; `kur`, her açılışta içeriği hazırlayan işlev. Düğme sınıfları: `ana` birincil, `metin-btn` vazgeç, `hs-tehlike` tehlikeli.

## Önerilen sıra (Törehan'ın Dilim 1 tepkisine göre)
2. Onay, bilgi ve video pencereleri; ilk giriş (dil, ad). **Yapıldı (v0.99.151).**
3. Ödül: günlük giriş, kutu, altın, sezon sonu, Ranked açıldı. **Yapıldı (v0.99.152).**
4. Profil, İstatistikler, Görevler ve pass sayfaları.
5. Market ve Koleksiyon'un ürün sayfası, bölüm sayfası.
6. Yarışma, Kapışma ve arkadaş odası pencereleri.
