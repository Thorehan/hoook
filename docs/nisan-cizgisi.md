# Nişan çizgisi denemesi (v0.99.87, Fable Görev 25 A)

## Neden

Kapalı denemede (13/12) denekler "neden buraya kanca attı?" diyor; hızlı oyunda istenmeyen aşağı halka seçiliyor. Karar (Törehan 13/12): geriye/aşağıya kanca atma kalır, nişan kuralı değişmez, hedef kilidi yapılmaz. Bu deneme yalnız kancanın nereye gideceğini **önceden göstermeyi** dener.

## Nasıl açılır

- `?nisan=cizgi`: ince ve soluk çizgi (1,6 px, saydamlık 0,45).
- `?nisan=cizgi2`: kalın ve belirgin çizgi (2,6 px, saydamlık 0,72).
- `?nisan=0`: kapatır. Seçim oturum boyunca kalır (sessionStorage `hoook.nisan`, `?firlat=` gibi); sekme kapanınca biter.
- Üstte küçük "deneme: nişan çizgisi 1/2" işareti görünür.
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

## Karar için sorular (Törehan)

1. Hangisi: `cizgi` (ince) mi, `cizgi2` (belirgin) mi, hiçbiri mi?
2. Aşağı hedefin kesikli ve soluk görünüşü "bu aşağı atış" diye okunuyor mu?
3. Açılırsa nerede: yalnız ilk bölümler mi, her yerde mi, Ayarlar'da seçenek mi? (Yarışma modlarında ve canlı maçta açmak ayrı karar.)
