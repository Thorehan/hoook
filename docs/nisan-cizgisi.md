# Nişan çizgisi (v0.99.87 deneme, Fable Görev 25 A; v0.99.89 sakinleştirme; v0.99.91 herkese açık, Görev 28; v0.99.95 dokunmatikte hassas dokunuş kapalı, Görev 30)

## Neden

Kapalı denemede (13/12) denekler "neden buraya kanca attı?" diyor; hızlı oyunda istenmeyen aşağı halka seçiliyor. Karar (Törehan 13/12): geriye/aşağıya kanca atma kalır, nişan kuralı değişmez, hedef kilidi yapılmaz. Bu deneme yalnız kancanın nereye gideceğini **önceden göstermeyi** dener.

## Karar ve v0.99.91 (Törehan 13/12, Fable Görev 28)

Törehan (13/12): "b ayarı olsun", "her yerde açık". v0.99.91'den beri çizgi **herkese ve her modda varsayılan açık**; artık deneme değil.

- **Görünüş:** ince çizgi (1,6 px, saydamlık 0,45) + b degradesi: Çıra'nın yanında saydam, hedefe doğru belirginleşir. Kesikli aşağı/geri çizgi ve bekleyen hedef de aynı geçişle. 100 ms kayma ve belirme/sönme aynı. a ayarı (`ncSakin`) ve `nc` parametresi kalktı.
- **Her yerde:** Hikâye (karanlık bölümler dahil), Günlük, Haftalık, meydan okuma, Kapışma (bot, canlı, oda; Sıradan ve Ranked). Yalnız çizim: `drawAimMarkers`'ın `E.aim` sonucu; motor, nişan kuralı, Kapışma protokol 3 ve tekrar/hayalet kayıtları aynı. Kapışma'da rakip silüet olarak çizilir (`drawRakip`); rakibin çizgisi hiç çizilmez, her taraf yalnız kendi çizgisini kendi ekranında görür.
- **Ayarlar → Oyun → "Nişan çizgisi"** (anahtar, varsayılan açık; İngilizce "Aim line"). Kayıt öteki ayarlar gibi `kuyu.v2` içinde: `save.nisan` (yalnız kapatınca `false` yazılır; yedek kodu da taşır). Oyunda hemen geçerli. Anahtar Ayarlar'daki öteki anahtarlarla aynı (58×34, dokunma alanı 66×48 px).
- **Hareket azaltma:** cihazda `prefers-reduced-motion` açıksa (oyunun öteki hareket azaltmaları gibi) 100 ms kayma ve solma yok; çizgi doğrudan o anki hedefe çizilir, kalır.
- **`?nisan=0`:** karşılaştırma için bu oturumda kapatır (sessionStorage `hoook.nisan = '0'`; sekme kapanınca biter, Ayarlar'daki seçimi değiştirmez). Eski `?nisan=cizgi` / `?nisan=cizgi2` adresleri zararsız: çizgiyi açık bırakır (oturumluk kapatmayı siler). Eski oturum kaydı `hoook.nc` açılışta silinir.
- **Deneme işareti** ("deneme: nişan çizgisi 1/1a/1b") kalktı (sözlükteki metin de).
- **Ölçüm:** v0.99.87'de eklenen `nisanKosu()` dışlamaları kaldırıldı: `b_*`, `b_ilk`, `sk_gecti`, Kapışma `ks_*`/`kr_*`, kapalı deneme `d_*` (`d_tanitim` dahil), `ns_*`, `nk_*` çizgili koşularda normal sayılır. Kapalı deneme grubu çizgi açık oynar (`docs/kapali-deneme.md`).
- **1. bölüm eli (v0.99.67, `og_*`):** el görünürken çizgi eli bastırmasın diye (`ncOgKat`): tam elde (Faz 1: parmak, çip, öbür yarı karartılı) çizgi gizli; Faz 2'de (yalnız yarı ışığı ve bağ) ve 2–3. bölümün hafif tekrarında yarı soluk. Geçiş elin kendi solmasıyla (`og.alfa`) birlikte; el bitince çizgi yumuşakça gelir. Neden: el hedef halkayı zaten parlatıp bağla basılacak yere bağlıyor; Çıra'dan aynı halkaya ikinci bir çizgi aynı bilgiyi iki kez verir ve Faz 1'de karartılan öbür yarıdaki çizgi "buraya da basılır" gibi okunabilir. İlke: şüphede daha soluk.
- **Kesikli hedef çemberleri:** çizgi halkanın 25 px önünde biter (çember yarıçapı en çok ~18,4 px), ok işareti halkanın dış yanında; çakışma yok. Sıradaki hedefin ötesi önizlemesi (soluk kesikli çember) çizgisizdir.

Kod: `js/game.js` → `NISAN_KAPALI`, `nisanAcik()`, `nisanCizgi`, `ncHedef`, `ncGuncelle`, `ncKonum`, `ncOgKat`, `ncEgim`; Ayarlar `index.html` → `#nisanAnahtar`, `js/screens.js`, `KuyuGame.toggleNisan` / `nisanAyar`.

### Kare süresi (v0.99.91)

Masaüstü Chrome (başsız, geçici profil, Intel HD 630 GPU), 390×844, DPR 2, aynı oyun anı; çizgi Ayarlar anahtarıyla aynı sayfada açılıp kapatıldı, tur tur sırayla (açık, kapalı × 3). İki yöntem:

- **Oyun döngüsü:** oyunun kendi `requestAnimationFrame` geri çağrısının süresi (motor + çizim + gösterge), 4 sn × 3 tur (~470 kare/tur).
- **Yalnız çizim:** v0.99.87 yöntemi, `KuyuDebug.kare(0)` 2000 çizim × 3 tur; kırpılmış ortalama (%10–90) ve ortanca.

| | çizgi sayısı | döngü ort. açık / kapalı (ms) | tur farkları (ms) | döngü p95 açık / kapalı (ms) | kare hızı açık / kapalı | çizim kırpılmış açık / kapalı (ms) |
|---|---|---|---|---|---|---|
| Günlük | 2 | 1,16 / 1,00 | +0,12, +0,21, +0,13 | 1,77 / 1,53 | 119 / 118 | 0,55 / 0,49 |
| Kapışma bot (Yarış) | 2 | 1,73 / 1,59 | +0,37, −0,17, +0,23 | 2,90 / 2,80 | 105 / 110 | 0,67 / 0,70 |
| Hikâye 8 | 1 | 1,54 / 1,39 | +0,18, −0,38, +0,63 | 2,80 / 2,50 | 120 / 119 | 0,63 / 0,64 |

Okuma: degradeli çizgi kareye en çok ~0,1–0,15 ms ekler (Günlük'te tutarlı; Kapışma ve Hikâye'de fark tur gürültüsünün içinde, işareti bile değişiyor). 60 fps'te kare bütçesi 16,7 ms, yani <%1. Kare hızı değişmedi (başsız tarayıcıda dikey eşitleme yok, ~120; Kapışma'daki 105–110 iki durumda da var, botun motor adımı). v0.99.87'deki degradesiz çizgi ~0,01 ms'ydi; fark çizgi başına her karede bir `createLinearGradient`. Ucuz telefonda kontrol telefon testi §110 (`?olcum=1`).

## Nasıl açılırdı (v0.99.87–v0.99.90, tarihçe)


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
- **Basış hemen atmayacaksa (v0.99.95, Görev 30):** kanatla uçarken (motor kanca atmaz) çizgi yok; boş atışın kilidinde (basış tampona girer, kilit bitince yeniden nişan alınır) çok soluk (normalin %18'i). Geçiş doğrusal 150 ms, yanıp sönmez; hareket azaltmada doğrudan (`ncKilitKat`).

## Dokunmatikte hassas dokunuş kapalı (v0.99.95, Görev 30, Törehan 13/12: "Telefonda kapat")

Görev 29'un bulgusu: başparmak bölgesinde (ekranın alt yarısı) basan oyuncu çoğu zaman Çıra'nın altındaki ya da öbür yandaki bir halkanın 40 birim yakınına değiyordu; motorun hassas dokunuşu (`aimTemel`, dokunulan yere 40 birimden yakın erişilebilir halka) o halkayı alıyor, yan kuralını, yukarı önceliğini ve "tutunurken aşağı yok" kuralını atlıyordu. Çizgi bir halkayı, kanca başkasını gösteriyordu.

- `game.js` → `pointerdown`: `pointerType` `mouse` ya da `pen` ise `E.aim(sim, f, dünyaX, dünyaY)` (bugünkü gibi hassas); `touch`, boş ya da bilinmeyen ise `E.aim(sim, f)` (yalnız yarı). `engine.js` aynı; botlar zaten dokunuş yerisiz.
- Kapışma günlüğü değişmedi: `[t, 'b', x, y, taraf]` zaten `E.aim`'in verdiği **hedefi** yazar, dokunuş yerini değil; dokunmatikte yazılan hedef de yerel olarak `E.press`'e gidenle aynı. Günlük sunucuya gitmez (sonuçta yalnız sayısı); protokol 3 ve `makul` yalnız özet ve konum örneklerine bakar. Hayalet yalnız konum örnekleri kaydeder.
- Nişan kuralı, bekleme, tampon, kurtarma ve seçim belleği aynı. Karar gecikmesi (yükselirken hedef 117 ms'de bir değişir) bu işte çözülmedi.

Ölçüm `node tools/nisan-cizgi-olcum.js` (390×844, basıştan önceki son karedeki çizgi ↔ tutunulan; `ESKI=1` v0.99.94 davranışı, `DOKUN=fare` fare/kalem):

| mod | ipte (önce → sonra) | yükselirken | düşerken |
|---|---|---|---|
| Hikâye | %5,3 → %0,4 | %20,8 → %12,4 | %19,9 → %14,6 |
| Günlük | %11,1 → %0,4 | %32,1 → %8,1 | %19,7 → %12,3 |
| Kapışma | %11,4 → %0,5 | %19,6 → %11,4 | %19,8 → %12,4 |

Uyuşmayan tutunmada aşağıya gidilen: 1870 / 2521 → 18 / 177. Kalan son kare uyuşmazlığının çoğu (1517 / 1749) boş atış kilidinde basılanlar; o anda çizgi artık çok soluk. Karar anındaki çizgiye göre kalan uyuşmazlığın ~%70'i karar gecikmesi (Hikâye %57, Günlük %72, Kapışma %70; yükselirken %72–79).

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

Varsayılan olarak **b**. Hızlı oyunda sürekli etkili, kural yok, zamana bağlı değil (yanıp sönme hissi vermez). a + b birlikte denenebilir ama a'nın hızlı oyunda katkısı küçük. Karar telefonda (telefon testi §108). v0.99.91'e kadar hiçbiri herkese açılmadı; karar b (yukarıda).

## Karar için sorular (Törehan)

1. ~~Hangisi: `cizgi` (ince) mi, `cizgi2` (belirgin) mi, hiçbiri mi?~~ Karar verildi: ince. ~~Şimdi: bugünkü ince mi, a mı, b mi?~~ Karar (13/12): b (v0.99.91).
2. Aşağı hedefin kesikli ve soluk görünüşü "bu aşağı atış" diye okunuyor mu? (Açık; telefon testi §110.)
3. ~~Açılırsa nerede: yalnız ilk bölümler mi, her yerde mi, Ayarlar'da seçenek mi? (Yarışma modlarında ve canlı maçta açmak ayrı karar.)~~ Karar (13/12): her yerde açık, yarışma modları ve canlı maç dahil; Ayarlar'da kapatılabilir (v0.99.91).
