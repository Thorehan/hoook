# Nişan çizgisi denemesi (v0.99.87, Fable Görev 25 A; v0.99.89 sakinleştirme)

## Neden

Kapalı denemede (13/12) denekler "neden buraya kanca attı?" diyor; hızlı oyunda istenmeyen aşağı halka seçiliyor. Karar (Törehan 13/12): geriye/aşağıya kanca atma kalır, nişan kuralı değişmez, hedef kilidi yapılmaz. Bu deneme yalnız kancanın nereye gideceğini **önceden göstermeyi** dener.

## Nasıl açılır

- `?nisan=cizgi`: ince ve soluk çizgi (1,6 px, saydamlık 0,45).
- ~~`?nisan=cizgi2`~~: kalın çeşit v0.99.89'da kaldırıldı (Törehan 13/12: "çok fazla göz yoruyor"). Adres eski bağlantıyla gelirse ince çeşit açılır.
- `&nc=a` ya da `&nc=b`: sakinleştirme denemesi (v0.99.89, aşağıda), `&nc=0` kapatır; o da oturum boyunca kalır (`hoook.nc`).
- `?nisan=0`: kapatır. Seçim oturum boyunca kalır (sessionStorage `hoook.nisan`, `?firlat=` gibi); sekme kapanınca biter.
- Üstte küçük "deneme: nişan çizgisi 1" işareti görünür (ayar açıksa "1a" ya da "1b").
- Yalnız Hikâye bölümlerinde (karanlık bölümler dahil) ve bot maçlarında (Kapışma) çalışır. Günlük, Haftalık, meydan okuma, canlı ve oda maçları bugünkü gibi.
- Deneme koşuları ve maçları ölçüme gitmez: `b_*`, `b_ilk`, `sk_gecti`, Kapışma `ks_*`/`kr_*` sayılmaz; kapalı deneme sayaçları (`d_*`, `ns_*`, `nk_*`) da sayılmaz.

## Ne çizer

- Çıra'dan sol hedefe turkuaz, sağ hedefe sarı çizgi (işaretlerle aynı renkler). O yanda hedef yoksa çizgi yok (yalnız bugünkü soluk ×).
- Hedef, `drawAimMarkers`'ın zaten hesapladığı `E.aim` sonucudur; nişan seçimi ve motor aynı (engine.js'e dokunulmadı).
- **Aşağı/geri hedef:** çizgi kesikli ve daha soluk. Tanım `tools/nisan.js` → `asagiDenetle` ile aynı: boş atış, kurtarma ve ilk çengel değil; hedef Çıra'nın 5 px altında.
- **Bekleyen yukarı hedef** (kanca az sonra atılacak): çizgi yarı saydam, işaret gibi.
- İki yan aynı hedefteyse tek çizgi. Kurtarma kancası durumunda çizgi yok (bugünkü kesikli kurtarma yolu kalır).
- Çizgi Çıra'dan 16 px uzakta başlar, halkanın 25 px önünde biter (kesikli hedef çemberine değmez).
- **Titreme yok:** hedef değişince çizginin ucu 100 ms'de yumuşakça yeni hedefe kayar; beliren çizgi 100 ms'de solarak gelir, kaybolan 100 ms'de söner. Geçiş saate bağlı; karanlık bölümde aynı karede iki kez çizilmesi durumu değiştirmez.
- Karanlıkta işaretler gibi karanlığın üstüne yeniden çizilir.

## Kod

`js/game.js` → `NISAN_DENEME`, `nisanKosu()`, `nisanCizgi`, `ncHedef`, `ncGuncelle`, `ncKonum` (`drawAimMarkers` içinden, işaretlerin altında). Yeni metin `deneme: nişan çizgisi {s}` (`js/dil/en.js`).

## Ölçüm (kare maliyeti)

Masaüstü Chromium, 390×844, 8. bölüm, aynı oyun anı (iki yukarı hedef), 2000 çizim × 3 tur:

| | çizgi işlevi (µs/kare) | bir karenin çizimi, kırpılmış ortalama (ms) | ortanca (ms) |
|---|---|---|---|
| parametresiz | yok | 0,50–0,53 | 0,4–0,5 |
| `cizgi` | 7,5–7,9 (ilk tur 22,8) | 0,24–0,28 | 0,2–0,3 |
| `cizgi2` | 7,5–10,1 | 0,24–0,33 | 0,2–0,3 |

Çizgi kareye ~0,01 ms ekler; toplam çizim farkı ölçüm gürültüsünün içinde (sıralama bile tutarsız). Telefonda `?olcum=1` ile kontrol telefon testi §106'da. Tarayıcı paneli arka planda olduğundan gerçek kare hızı (fps) burada ölçülemedi.

## Görüntüler

390×844'te alındı (oturum klasöründe, depoya eklenmedi): iki yukarı hedef, sol yan aşağı hedef (kesikli), sağ yanda hedef yok, karanlık bölüm (103, `cizgi2`), Kapışma Yarış (`cizgi`).

## Karar (Törehan 13/12)

`cizgi2` elendi ("çok fazla göz yoruyor"); ince çeşit "olabilir". İlke: oyunda göz yorgunluğu ve dikkat dağıtan şeyler akışı bozmamalı; seçenek sunulurken en sakin olan varsayılan olur.

## v0.99.89: sakinleştirme denemesi (kalıcı değil)

Amaç: hızlı oyunda göz çizgiyi değil halkayı izlesin. İki ayar ayrı denenir, hiçbiri herkese açık değil:

- **a, `?nisan=cizgi&nc=a`:** çizgi uçarken (ip yokken) ve hedefi değiştikten sonra 300 ms boyunca tam görünür. İpte sallanırken hedef 300 ms'den uzun aynı kalırsa çizgi 0,35 katına iner (0,45 × 0,35 ≈ 0,16 saydamlık). Geçiş 150 ms, doğrusal. Kod: `ncSakin`, `NC_TAZE`, `NC_SONUK`, `NC_YUMUSAK`.
- **b, `?nisan=cizgi&nc=b`:** çizgi boyunca renk geçişi var: Çıra'nın yanında tamamen saydam, hedefin yanında bugünkü saydamlık (0,45). Kesikli aşağı çizgi ve bekleyen hedef de aynı geçişle çizilir. Kod: `ncEgim`.
- Kalınlık (1,6 px), renkler, 100 ms kayma, kesikli aşağı çizgi aynı. Nişan kuralı ve motor aynı.

### Kare dizileri

Hikâye 8'de aynı tohum ve aynı girdilerle üç ayrı koşu, 2,4 sn, 0,2 sn arayla. Kareler tuvalden alındı; HUD yok. Masaüstü Chromium, 390×844. Dosyalar oturum klasöründe, depoya eklenmedi:

- `nisan-karsilastirma.jpg`: üç satır (bugünkü / a / b) × 7 kare, 0,4 sn arayla.
- `nisan-z-serit.jpg`, `nisan-a-serit.jpg`, `nisan-b-serit.jpg`: her biri 13 kare.
- `nisan-a-ince-zaman.jpg`: ilk 1,2 sn, 0,1 sn arayla, bugünkü ve a üst üste.
- `kare/`: tek tek jpg'ler.

### Ne görünüyor

- **b**, çizginin Çıra'ya yakın yarısını siler. Göz Çıra'nın çevresinde çizgiyle karşılaşmaz; çizgi halkaya doğru "akar" ve halkanın yanında bugünkü kadar görünür. Yön yine okunuyor. Her durumda, hızlı oyunda da sürekli sakinleştirir.
- **a**, hızlı oyunda bugünküyle neredeyse aynı görünür. Hızlı oyuncuda ipte kalma kısa (0,2–0,6 sn), ipteyken de hedef sık değişir; çizgi yalnız kısa anlarda solar. Aynı bölümde 13'er saniyelik üç koşuda (tohum 7, 3, 11) ölçüldü:

| Oyuncu | İpte geçen süre | Çizginin soluk olduğu süre (hedefli karelerde) |
|---|---|---|
| hızlı (ip 0,25–0,6 sn) | %37–41 | %7–8 |
| yavaş (ip 0,8–1,8 sn) | %72–74 | %35–37 |

  Yani a en çok yavaş oyuncuyu sakinleştirir. Göz yorgunluğunun en çok olduğu hızlı oyunda etkisi azdır.

### Öneri

Varsayılan olarak **b**. Hızlı oyunda sürekli etkili, kural yok, zamana bağlı değil (yanıp sönme hissi vermez). a + b birlikte denenebilir ama a'nın hızlı oyunda katkısı küçük. Karar telefonda (telefon testi §108). Hiçbiri herkese açılmadı.

## Karar için sorular (Törehan)

1. ~~Hangisi: `cizgi` (ince) mi, `cizgi2` (belirgin) mi, hiçbiri mi?~~ Karar verildi: ince. Şimdi: bugünkü ince mi, a mı, b mi?
2. Aşağı hedefin kesikli ve soluk görünüşü "bu aşağı atış" diye okunuyor mu?
3. Açılırsa nerede: yalnız ilk bölümler mi, her yerde mi, Ayarlar'da seçenek mi? (Yarışma modlarında ve canlı maçta açmak ayrı karar.)
