# Tırmanma yarışı (v0.99.110 ilk adım, v0.99.111 canlı 1v1, v0.99.112 öğretim yolu, v0.99.113 Ranked; Fable Görev 38–41)

Törehan'ın 15/12 kararı: ranked = 1v1 tırmanma yarışı (bkz. `hoook-competitive-yonu`). Bu sürüm yalnız **kuyuyu** ve **tek başına ısınma koşusunu** getirir: rakip, eşleşme, ödül, sıralama yok.

## Nasıl açılır

- `?yaris=2` açar (telefonda kalır, `hoook.yaris`), `?yaris=0` kapatır. Kanca 2 ve hız 2'yi de açar; ilerleme deneme kaydına gider, sunucuya bir şey gitmez.
- Yarışma sekmesinde "deneme: tırmanma yarışı" → **Başla**.
- `?boy=N` (metre, 100–3000) kuyunun uzunluğunu dener; sekme kapanınca varsayılana döner, `?boy=0` siler. Örnek: `?yaris=2&boy=900` kısa, `?yaris=2&boy=1600` bugünkü.
- Node: `YARIS=2`.

## Kurallar

- Kuyu, elle yazılmış parçaların (`js/yaris-parca.js`) tohumla dizilmesidir (`js/yaris.js` → `dizilim`, `kuyu`). Aynı tohum aynı kuyuyu verir.
- **Bağlantı kuralı:** her parçanın en alt halkası u=0'da, x 110–250 arasında; en üst halkası h−220 ile h−160 arasında, x 110–250 arasında. Böylece her parça her parçanın üstüne oturur.
- **Dizilim:** aynı parça art arda gelmez; iki çatal arasında en az 2, iki hız parçası arasında en az 3 başka parça; bir parça bir kuyuda en çok 4 kez; zorluk baştan sona 1 → 3 yükselir (adaylar hedef zorluğun ±1'i); parça toplamı `AYAR.hedefBoy` (32500 birim ≈ 1620 m) geçince durur. Bitiş çizgisi en üst halkanın 2 m üstünde.
- **Düşme:** öldürmez. 26 m düşen oyuncu 1 sn sonra son tutunduğu güvenli halkaya konur (Kapışma Yarış'ın mevcut kuralı, `kapisma.js` → `Taraf` + `E.dirilt`; yeni mekanizma yazılmadı).
- **Süre tavanı:** tek başına koşuda 300 sn (yavaş oyuncu da bitişi görsün).
- Koşu ekranı: geri sayım, süre, bitişe kalan metre, yükseklik şeridi (bitiş bayrağı); rakip yok. Sonuçta süren ve en iyi süren.
- Hız 2 açıkken Sonsuz'daki hız halkası seyreltmesi yarışta yapılmaz (parçalar elle yazıldı).

## Parçalar (16)

| ad | tür | zorluk | boy m | halka | çatal |
|---|---|---|---|---|---|
| zikzak | akış | 1 | 38 | 4 |  |
| genis-zikzak | akış | 1 | 40 | 4 |  |
| merdiven | akış | 2 | 44 | 5 |  |
| uzun-zikzak | akış | 2 | 48 | 5 |  |
| sarkac | beceri | 2 | 45 | 5 |  |
| ahsap-duvar | beceri | 2 | 45 | 5 + 2 ahşap |  |
| kor | beceri | 2 | 48 | 5 |  |
| yay | beceri | 3 | 46 | 4 |  |
| cift-sarkac | beceri | 3 | 49 | 5 |  |
| hiz-orta | hız | 2 | 55 | 6 |  |
| hiz-yan | hız | 3 | 57 | 6 |  |
| catal-sarkac-sag | çatal | 2 | 55 | 10 | kolay sol, zor iki sarkaç |
| catal-sarkac | çatal | 3 | 58 | 10 | kolay sağ, zor iki sarkaç |
| catal-hiz | çatal | 3 | 60 | 12 | kolay sol, zor hız halkası + uzak halka |
| catal-yay | çatal | 3 | 58 | 10 | kolay sağ, zor yay + uzak halka |
| catal-kor | çatal | 2 | 55 | 11 | kolay sağ, zor kor sütunu |

Yeni engel türü yok. Çatallarda kolay yol sık, küçük adımlı zikzak.

## Ölçümler

Botlar (`tools/yaris-olcum.js`): kusursuz = akış tarzı, hata yok, tepki 0,10 sn; akış = akış tarzı, %5 hata, tepki 0,14 sn; temkinli = asılıp bekleyen, %5 hata, tepki 0,18 sn; hatalı (yalnız çatal tablosu) = akış, %20 hata.

### Uzunluk ve adalet (50 tohum, ≈1640 m, 33–36 parça)

| bot | bitiren | ortanca | en az–en çok | %10–%90 | tohumlar arası sapma ortancası |
|---|---|---|---|---|---|
| kusursuz | 50/50 | 41,3 sn | 34,4–53,3 | 37,2–46,0 | %5,6 |
| akış | 50/50 | 51,3 sn | 40,0–68,8 | 45,8–57,8 | %6,4 |
| temkinli (10 tohum) | 10/10 | 240 sn | 229–248 | | %1,8 |

Fable 21/12 kararı A: uzunluk akış botuna göre (≈50 sn). Temkinli hedefi kalktı. Aynı ölçüm 579 m'de: kusursuz 14,5, akış 18,1, temkinli 80 sn (temkinli 45/50: takıldığı yer ahşap parçasıydı, onarıldı). Sapan tohumlarda tek bir parça suçlu çıkmadı: bir parçanın bulunduğu kuyularda 100 m başına süre parçadan parçaya en çok %2,5 değişiyor. Yayılımı biraz düşürmek için hız parçalarına aralık ve tekrar sınırı kondu.

**v0.99.130 (Görev 54, düşüş canlı oyunla aynı), aynı 50 tohum:** kuyu boyu değişmedi.

| bot | bitiren | ortanca (önce → şimdi) | en az–en çok | %10–%90 | koşu başına düşüş (önce → şimdi) |
|---|---|---|---|---|---|
| kusursuz | 50/50 | 41,3 → 43,0 sn | 36,6–53,4 | 38,5–47,9 | 0,02 → 0,48 |
| akış | 50/50 | 51,3 → 53,5 sn | 41,5–67,2 | 47,9–62,7 | 0,14 → 1,28 |
| temkinli | 47/50 (300 sn içinde) | 238 → 240 sn | 220–275 | | 0,40 → 3,92 |

**Kilitlenen çift:** tepkisi hep 0,18 sn olan hatasız bot `hiz-yan → merdiven` geçişinde aynı salınım anına kilitlenip bitiremiyor (0,18–0,26 sn arası sabit tepkilerde; 460 ile bu 0,29–0,30'da oluyordu). Tepkisi 0,11–0,25 sn arası oynayan bot 20/20 bitiriyor, ortanca 25 sn (460 ile 24). Kusursuz ve akış botu 12/12. `tools/yaris-test.js` bu çifti oynayan tepkiyle sınar ve kilitlenen başka çift çıkarsa düşer.

### Akış ile asılarak oynama farkı (10 tohum, ≈1640 m)

| kural | kusursuz | akış | temkinli |
|---|---|---|---|
| kanca 2 + hız 2 (yarış) | 43,5 | 54,6 | 238 |
| kanca 2, hız 2 kapalı | 65,2 | 76,3 | 237 |
| bugünkü kanca ve hız | 52,4 | 64,0 | 230 |

Asılarak oynayan, akışla oynayandan 4–5 kat yavaş; fark hız 2'den gelmiyor (temkinli her kuralda aynı), hız 2 hızlıları %33 hızlandırıyor. Kapışma botları da aynı tabloyu verir (579 m'de Efsane 10, Usta 12, İyi 17, Orta 56, Acemi 68 sn). Hız 2 değerleri için bilgi.

### Çatallar (her yol 10 deneme, parça iki zikzak arasında)

Yol zorlanır; tabloda yalnız o yoldan gerçekten geçen koşular sayılır (bot bazen öbür yola kayar, "geçen/deneme" bu yüzden düşük).

| çatal | bot | kolay sn (geçen) | zor sn (geçen) | zor kazancı |
|---|---|---|---|---|
| catal-sarkac-sag | kusursuz | 3,8 (10) | 4,0 (8) | −0,1 |
|  | hatalı | 5,6 (9) | 5,9 (3) | −0,4 |
| catal-sarkac | kusursuz | 4,0 (10) | 4,5 (4) | −0,5 |
|  | hatalı | 5,5 (10) | 5,7 (6) | −0,2 |
| catal-hiz | kusursuz | 4,1 (10) | 3,9 (8) | +0,2 |
|  | hatalı | 5,8 (10) | 5,5 (7) | +0,3 |
| catal-yay | kusursuz | 4,0 (10) | 3,6 (5) | +0,4 |
|  | hatalı | 6,5 (10) | 5,6 (1) | +0,9 |
| catal-kor | kusursuz | 4,3 (10) | 3,7 (4) | +0,6 |
|  | hatalı | 5,6 (10) | 5,4 (3) | +0,2 |

Ölçüt (Fable 21/12): zor yol hatasız geçene ≥ ~0,5 sn kazandırmalı, hata yapana kaybettirmeli. **Bugün hiçbir çatal ikisini birden tutmuyor.** catal-kor kusursuza kazandırıyor ama hatalıya da kaybettirmiyor; catal-yay yakın (+0,4) ama hatalı örneği 1. Neden: hız 2'de sık halka zinciri zaten en hızlı yol; zamanlama isteyen öğe (sarkaç, kor, yay) hatasız oyuncuya bile çok az kazandırıyor. Denenen ve tutmayan biçimler (seyrek sütun, yay sütunu, menzil dışı halka + bekleme, sarkaç sütunu) çalışma notlarında; hiçbiri ölçütü geçmedi. Karar (Törehan 21/12): çatallar çeşitlilik parçası olarak kalır, ölçüt kalktı (aşağıda).

## Araçlar

- `node tools/ogretim-test.js`: yedi dersin bot tablosu, her dersin kendi fikri, kilit, sözlük, v0.99.111 ile aynılık.
- `node tools/canli-uctan.js [canli] tirman`: iki bot istemciyle uçtan uca canlı yarış (yerel sunucu ya da gerçek Worker). 21/12'de gerçek Worker'da 6/6 geçti.
- `node tools/yaris-test.js`: havuz, bağlantı kuralı, tohum belirliliği, 200 tohumda dizilim kuralları, Kapışma modları aynı, yumuşak dönüş, her parça tek başına ve her ikili komşulukla bitirilebilir (kusursuz ve hatasız temkinli), sayfa, anahtar, sözlük.
- `node tools/yaris-olcum.js 50` (uzunluk ve adalet; `BOY=birim`, `MODEL=kusursuz,akis`, `TEMKINLI_TOHUM=10`, `HIZ2=0`, `KANCA2=0`, `JSON=dosya`), `CATAL=1 … 10` (çatal tablosu), `PARCA=1` (her parça tek başına).
- `node tools/yaris-serit.js [tohum] [dosya.svg]`: bir kuyunun baştan sona tek görüntüsü.

## Kararlar (Törehan, 21/12)

- **Çatallar çeşitlilik parçası olarak kalır.** 5 çatal havuzda; "zor yol hatasız geçene kazandırsın" hedefi kalktı, yeniden tasarım yok (ölçüm tablosu yukarıda, bilgi için).
- **Yavaş maç için süre tavanı:** canlı eşleşmede süre dolunca daha yüksekte olan kazanır. Bu canlı eşleşme adımının kuralı; tek başına koşuda yok (orada tavan 300 sn, yalnız bitişi görmek için). Değer henüz seçilmedi; Fable'ın başlangıç önerisi 90 sn.

## Canlı 1v1 (v0.99.111, Fable Görev 39)

Yalnız canlı rakip: bot ve kayıt yok. Rank, ödül, altın, görev ilerlemesi, ölçüm yok; deneme kaydına da yalnız tek başına koşu yazılır.

- **Giriş:** Yarışma → "deneme: tırmanma yarışı" → **Rakip ara**. Sayfa açılınca sunucuya bir kez `/oda/saglik` sorulur; sunucu tırmanmayı tanımıyorsa (yeni Worker dağıtılmadı) düğme kilitli ve "Canlı: yakında".
- **Bekleme:** Rakip ararken ısınma kuyusu (tek başına koşu) oynanır; üstte ince "rakip aranıyor". Bota düşme yok, 15 sn sınırı yok: kuyruk düşerse 1–10 sn aralıkla kendiliğinden yeniden girilir. Duraklat → **Sıradan çık** (koşu sürer); ana menüye dönmek de sıradan çıkarır.
- **Eşleşme:** sade bildirim ("rakip bulundu", kısa ton ve titreşim), ardından mevcut maç kartı ve 5 sn geri sayım. Aynı tohum = aynı kuyu, taraflar birbirini etkilemez; rakip yükseklik şeridinde ince ikinci işaret ve soluk siluet (Kapışma'nın mevcut gösterimi). Nişan çizgisi ve işaret yok.
- **Kazanan:** önce bitişe varan. Süre tavanı (varsayılan 90 sn, `?tavan=N` 30–300 ile denenir, sekme kapanınca döner, `?tavan=0` siler) dolunca daha yüksekte olan; eşit yükseklikte berabere. Düşen elenmez (yumuşak dönüş).
- **Kopma ve terk (canlı Sıradan'ın bugünkü kuralı):** maçta 5 sn haber gelmeyen kopmuş sayılır, rakibi kazanır; ikisi de koparsa berabere; "Maçtan çık" ya da 10 sn'den uzun arka plan yenilgidir.
- **Sonuç:** Kazandın / Kaybettin / Berabere, iki süre (bitiren) ya da iki yükseklik; **Yeniden** (yeni ısınma + sıra) ve **Çık**.
- **Kuyruk ayrımı:** mod adı `tirman`; kuyruk anahtarı `tirman:<tavan>:<boy>`, yani yalnız aynı tavan ve uzunluktaki deneme oyuncuları eşleşir; Yarış/30 Saniye/Su kuyruklarına karışmaz.
- **Protokol:** sürüm artmadı (3). `tirman` yalnız `AG.ESLESME_MODLAR`'da (arkadaş odası `AG.MODLAR` aynı). `ara` iletisine yalnız tırmanmada `ayar: { tavan, boy }` eklenir; `basla` iletisine yalnız tırmanmada `tavan`, `boy`. Öbür modların iletileri bayt bayt aynı (`tools/yaris-canli-test.js` §4, v0.99.110 dosyalarıyla karşılaştırır). `/oda/saglik` artık `eslesmeModlar` döner. Eski sunucu `tirman`'ı `gecersiz` diye reddeder → istemci "yakında".
- **Anlık hız sınırı (v0.99.180):** tırmanmada 5000 (öbür modlar 3000, 30 Saniye 9000). 3000 iken dürüst koşuların %0,18'i, yani yaklaşık 270 maçta biri haksız geçersiz sayılıyordu; en yüksek ölçülen 3700. Yalnız sunucu denetler (`AG.makul`); istemci sürümü fark etmez, düzeltme Worker dağıtılınca geçerli olur.
- **Hile sınırı:** bugünkü kadar: sunucu `AG.makul` ile olanaksız sıçrayışı ve tırmanmada `boy / 110 m/sn`'den kısa bitişi reddeder (botların en hızlısı ≈ 51 m/sn ortalama). Ranked için koşu doğrulaması (girdi kaydını sunucuda yeniden oynatma) açık iş.
- **Anahtar kapalı:** `?yaris=2` olmayan oyuncuda hiçbir akış değişmez (kanca 2 kilidinde tırmanma eşleşme odası tek istisna, `js/oda.js` → `this.tirman`).
- Test: `node tools/yaris-canli-test.js` (kurallar, kuyruk, oda çekirdeği, bayt eşitliği, eski sunucu, sahte sunucuyla uçtan uca).

## Öğretim yolu (v0.99.112, Fable Görev 40)

Yarıştan önce yedi kısa ders (`js/ogretim.js`), yalnız `?yaris=2` ile. Dersler yarışın tek başına koşusunda oynanır: kanca, boşa atış, düşünce son halkaya dönüş ve bitiş çizgisi yarıştakiyle aynı. Kuyular elle yazılı ve sabit; yeni ekran ya da görsel öğe yok (mevcut sade kart, duvar yazısı, sonuç kartı). Hikâye'nin 166 bölümüne dokunulmadı.

| Ders | Tek fikir | Nasıl yaşatılır |
|---|---|---|
| 1 Yukarı | Halka hangi yandaysa o yana bas | Her halkadan yalnız bir yanda halka var |
| 2 Boşa atış | O yanda halka yoksa kanca boşa gider | İlk halkada boş yana basan yalnız yere iner |
| 3 İki halka | Aynı yanda iki halka: kenara en yakın | Kenardaki kimi zaman alçak, kimi zaman yüksek |
| 4 Biraz düş | Aşağı atış yok, bırak ve biraz düş | Altı yerde asılıyken hiçbir yanda hedef yok; aynı hizadaki halkaya ancak süzülünce basılır |
| 5 TAM | Varmadan hemen önce bırak | 200 birimlik düzenli zikzak: üç TAM üst üste fırlatır |
| 6 Akış | Düşmeden zincirle | Uzun zikzak: akış fırlatması |
| 7 Mini yarış | Hepsi bir arada | Yarışın dört parçası, süre sayacı; nişan çizgisi ve işaretler kuyunun yarısında kapanır |

- **Akış:** ilk giriş ("dokun" ekranından sonra) 1. derse düşer (v0.99.193: yalnız yeni oyuncu; ilerlemesi olana ilk yarıştan önce bir kez teklif edilir, atlayabilir); yarıda bırakan ana ekrana döner, Yarışma'daki şerit "Öğretim n/7 · Devam et" olur. 7. ders bitince şerit bugünkü "Başla / Rakip ara"ya döner. `?ogretim=0` atlar (bu cihazda kalır), `?ogretim=1` baştan başlatır.
- **Kayıt:** deneme kaydında `save.yaris.ders` (biten ders) ve `save.yaris.mac` (biten canlı maç; çıkan sayılmaz). Ödül, ölçüm, en iyi süre yok.
- **Ranked satırı:** şeridin altında "Ranked: N maç sonra" (N = 3, `RANKED_MAC`; yalnız biten canlı Sıradan maçları sayılır). Sonrası: Ranked bölümü.

Bot tablosu (`node tools/ogretim-test.js`, 40 koşu; hepsi 40/40 bitirir). Süre: ortanca (en az–en çok) sn. Fırlatma: en az bir kez tetiklenen koşu oranı, havada bırakan (akış, %5 hata) botla; asılarak giden temkinli bot hiç fırlatmaz.

| Ders | Temkinli süre | Akış süre | Üç TAM fırlatması | Akış fırlatması |
|---|---|---|---|---|
| 1 Yukarı | 20.8 (19.4–24.1) | 3.8 (3.2–10.1) | %98 | %93 |
| 2 Boşa atış | 21.1 (19.6–27.4) | 4.2 (3.4–7.9) | %100 | %78 |
| 3 İki halka | 20.5 (20.3–31.6) | 4.0 (3.1–7.8) | %100 | %85 |
| 4 Biraz düş | 24.6 (24.6–35.6) | 5.5 (4.6–9.5) | %98 | %43 |
| 5 TAM | 21.0 (19.4–25.7) | 4.3 (3.6–15.1) | %98 | %80 |
| 6 Akış | 22.2 (20.5–30.5) | 6.0 (3.7–11.1) | %78 | %73 |
| 7 Mini yarış | 21.3 (21.3–29.1) | 6.0 (3.6–11.2) | %95 | %68 |

İnsan süresi botların arasında beklenir: temkinli ≈20–25 sn, akıcı oynayan daha kısa.

## Ranked denemesi (v0.99.113, Fable Görev 41)

Yalnız `?yaris=2`. Tek tür: 1v1 tırmanma yarışı, yalnız canlı rakip; çark, bot, kayıtlı rakip, altın girişi ve özel görev yok. Bugünkü Ranked (botlu, çarklı, `save.rank`) değişmedi ve bununla ilgisi yok.

- **Açılış:** 3 biten canlı Sıradan tırmanma maçı (çıkılan sayılmaz). `?ranked=1` kilidi atlar (adreste durduğu sürece).
- **Giriş:** "Ranked için giriş yap" → oyunun bugünkü kimliği (Firebase anonim hesap) açılır; hesap yalnız düğmeye basınca oluşur. Oyunda başka giriş türü henüz yok. Kanca 2 kilidinin tek istisnası bu kimlik ve kendi rankını okumak; skor, ölçüm, tablo kapalı kalır (`js/online.js` → `rankedAcik`, `rankedBelge`, `rankedOku`).
- **Kuyruk:** ayrı (`tirman-ranked`), ayar sunucuda sabit: tavan 90 sn, 1625 m; `?boy=` ve `?tavan=` yok sayılır. Görünen rank puanı en yakın olanla eşleşir: ±100, her 10 sn'de +100, 60 sn'den sonra herkes (`js/kapisma-ag.js` → `RANKED`; `olcu: 'guc'` yapılırsa gizli güce göre). İki kişiden uzun bekleyenin aralığı geçerli. İstemci 10 sn'de bir "yokla" gönderir (kuyruk nesnesinde zamanlayıcı yok, boşken uyur). Beklerken ısınma kuyusu; bota düşme yok. Aynı hesap kendisiyle eşleşmez.
- **Puan (sunucuda, `sunucu/src/tirman-rank.js`, kural `js/rank.js` → `isle`):** galibiyet +25; yenilgi Bronze −10, Silver −13, Gold −16, Platinum −20, Diamond ve üstü −25; 0'ın altına inmez. Gizli güç Elo (başlangıç 1000, K 32). Berabere: görünen puan değişmez, gizli güç Elo'nun yarım sonucuyla biraz oynar. Terk ve kopma yenilgi. Kademeler ve rozetler bugünkü. Rövanş yok ("Yeniden" yeni aramadır).
- **Sezon:** takvim ayı, Türkiye saati ("2026-12"). Yeni ayda puan, maç sayıları ve kademe sıfırdan; gizli güç taşınır.
- **Kayıt:** D1 tablosu `tirman_rank` (göç `sunucu/goc/002-tirman-rank.sql`). Yalnız oda nesnesi yazar; istemcinin puan bildirdiği uç ya da ileti yok. Aynı maç iki kez yazılmaz (`son_mac`); yazılamazsa oda 5, 10, 15 … sn sonra 5 kez daha dener, oyuncuya "Rank puanı birazdan işlenecek" yazar. Kimlik hiçbir iletide yok, yazınca odadan silinir. 60 gün güncellenmeyen satır temizlenir (bugünkü kural).
- **Hile sınırı:** bugünkü denetim (`makul`: 110 m/sn, tavan) + `rankedSupheli`: yükseklik azalıyor (`azalan`), sıçrıyor (`sicrama`), bitiş akla yatkın olmayacak kadar hızlı (`hizli`, v0.99.127) ya da saniyede 0,8'den az özet yollamış (`seyrek`). Şüpheli ya da reddedilen maçta iki tarafa da puan yazılmaz, yalnız şüphelinin `supheli` sayacı artar. Ölçüm: 75 bot koşusunda yükseklik hiç azalmadı. Bitiş çizgisinin kendisi ayrı denetlenir (aşağıda "Bitiş çizgisi").
- **Arayüz:** Yarışma şeridinde rozet, kademe, puan, maç/galibiyet ve "Ranked ara"; maç kartında iki oyuncunun rozeti; sonuç kartında bugünkü rank satırı. Sunucuda yoksa "Ranked: yakında".
- **Ödül (deneme kaydı `save.yaris.odul`, gerçek cüzdan değil, v0.99.193: yarış deneme olmaktan çıkınca cüzdana da yazılır; `js/yaris.js` → `AYAR.odul`):** ateşböceği, Sıradan 12 / berabere 8 / yenilgi 6, Ranked 18 / 12 / 9, çıkan 0. Ölçek Kapışma'nın bugünkü maç ödülü (pass puanı 12/8/6). Günlük sınır da onunki: 1–5. maç tam, 6–10. yarım, sonrası beşte bir; iki tür aynı sayacı paylaşır.
- **Protokol:** sürüm aynı (3). `/oda/saglik` → `tirmanRanked` (tablo yoksa false). Eski istemci yeni sunucuyla aynı iletileri alır; yeni istemci eski sunucuda "yakında" der.
- **Dağıtım sırası:** önce göç 002, sonra Worker. Ters sırada bozulan yok, Ranked göç yapılana dek kapalı görünür. **Geri dönüş:** Worker'ı önceki sürüme al (`npx wrangler@4 rollback`), sonra istenirse `DROP TABLE IF EXISTS tirman_rank;`.
- Test: `node tools/tirman-ranked-test.js`. `node tools/canli-uctan.js canli ranked` v0.99.116 dağıtıldıktan sonra yalnız uçlara bakar: aynı bilgisayardaki iki hesap artık eşleşmez (yerel sahte sunucuda tam maç sürer).

### Kendine karşı oynama ve temizlik (v0.99.116, Görev 43)

- **Aynı hesap** kendisiyle eşleşmez (v0.99.113'ten beri).
- **Aynı ağ:** aynı ağdan gelen iki Ranked araması hiçbir zaman eşleşmez (Sıradan'da serbest). IPv4'te adresin kendisi, IPv6'da ilk 64 bit (aynı evdeki her cihazın adresi farklı). Yalnız kısa tek yönlü özet, açık soketin ekinde; adres hiçbir yere yazılmaz (`kuyruk-cekirdek.js` → `agAdres`, `esBulRanked`). Yan etkisi: aynı Wi-Fi'daki iki kişi ve aynı ortak adresten çıkan mobil hat kullanıcıları birbirine düşmez.
- **Aynı iki oyuncu:** Türkiye günü başına 3 Ranked maç puana sayılır (`AG.RANKED.ciftUst`). Sonrası oynanır ama iki tarafa da hiçbir şey yazılmaz (galibiyet, yenilgi, gizli güç); sonuç kartında "Aynı rakiple günde yalnız 3 maç puana sayılır". Sayaç D1'de küçük ayrı tabloda (`tirman_cift`, göç 003): iki kimliğin ve günün tek yönlü özeti + maç kodu; gün bitince silinir. Bellekte tutulmadı: oda her maçta yeni kurulur, kuyruk nesnesi uyuyunca belleği gider. Tablo yoksa sınır uygulanmaz.
- **Günlük temizlik:** Worker'ın zamanlanmış tetikleyicisi (`wrangler.toml` `[triggers]`, her gün Türkiye 04:17) bütün saklama temizliğini yapar (`index.js` → `scheduled`, `temizle`): 60 günü geçen ölçüm kimliği, sıralama, sınır ve rank kaydı; dünkü çift sayacı; süresi dolmuş oda kodları. Ölçüm gönderimindeki eski yol yedek olarak sürer.
- **Kalan açık:** farklı ağdaki iki cihaz ya da hesap değiştiren biri bunları aşabilir; gerçek çözüm kalıcı giriş ve sunucuda yeniden oynatma.
- **Dağıtım:** önce göç 003, sonra Worker (`docs/online-kurulum.md`).

### Bitiş çizgisi (v0.99.127, Görev 50)

- **Sunucu çizgiyi bilir.** Kuyuya göre çizgi 1621–1681 m arasında. Oda, "bitirdim" gelince maçın tohumundan çizgiyi hesaplar (`js/yaris.js` → `odaCizgi`; oyunla aynı dosya ve aynı dizilim kodu) ve altındaki bildirimi reddeder (`kapisma-ag.js` → `makul`, neden `cizgi`): o taraf kazanamaz, iki tarafa da puan yazılmaz, `supheli` sayacı artar. Eski 5 m'lik pay (`RANKED.boyPay`) kalktı; pay yok, çünkü motor koşuyu ancak tam metre çizgiye varınca bitirir. Kural canlı Sıradan tırmanmada da geçerli.
- **Eşitlik:** 3000 oda tohumunda sunucunun çizgisi oyunun kurduğu kuyununkiyle aynı (0 fark); 100, 579 ve 3000 m'de 300'er tohum da. Tam çizgide biten geçer, 1 m altında biten reddedilir (`tools/tirman-ranked-test.js`).
- **Süre akla yatkın mı:** ortalama hız (çizgi ÷ süre) 75 m/sn'yi geçerse maç şüpheli (`RANKED.hizUst`; 1625 m'de ≈22 sn altı). Ölçüm, 250 kuyu: tepki süresi sıfır olan hatasız bot ortanca 57,6, en çok 60,8 m/sn (en kısa 26,9 sn); 0,10 sn tepkili kusursuz bot ortanca 42,4, en çok 55,6 (en kısa 29,5 sn). Sınır, en hızlısının %23 üstünde. v0.99.130'da (düşüş canlı oyunla aynı) aynı bot 250 kuyuda ortanca 57,6, en çok 61,3 (en kısa 26,5 sn): pay %22, eşik aynı kaldı. 110 m/sn'lik kesin ret aynı.
- **İşlem süresi:** tam kuyu kurulmaz, yalnız dizilim ve son parçanın en üst halkası. Yerel `workerd`'de sıcakken 0,25 ms; dizilim kodu Worker yüklenirken ısıtıldığından yeni açılan nesnede ortanca 0,7 ms (ısıtmasız 7,8 ms). Maçta en çok bir kez hesaplanır. Ücretsiz sınır 10 ms. Paket 90 KB (sıkıştırılmış 25 KB).
- **Protokol değişmedi (3):** iletiler aynı, eski istemci aynı biçimde oynar.
- **Sürüm ayrılığı:** `/oda/saglik` artık `kuyu` (kuyuların kısa imzası, `js/yaris.js` → `imza`) döner. İstemcininki farklıysa canlı tırmanma "yakında" görünür; yoksa sunucu dürüst oyuncunun bitişini reddederdi. **`js/yaris-parca.js` ya da dizilim kuralı değişirse Worker da dağıtılmalı.**
- **Dağıtım:** göç yok, yalnız Worker. Dağıtılana dek sunucuda v0.99.123 kuralı (5 m pay) sürer; istemci iki sunucuyla da çalışır.
- **Kalan açık:** çizgiyi gerçekten geçmeden, akla yatkın sürede ve düzgün artan yüksekliklerle bitiş bildiren istemci yakalanmaz; bunun çözümü girdi kaydını sunucuda yeniden oynatmak (v0.99.134'den beri gölge kipinde, aşağıda).

### Yarışla kazanılan ödüller (v0.99.118, Görev 45)

Satılmaz, yalnız yarışla kazanılır (Törehan 15/12 ve 21/12). Yalnız `?yaris=2`; kurallar `js/odul.js`, çizimler `js/odul-ciz.js`, test `tools/odul-test.js`. Sahiplik, kuşanma ve ilerleme deneme kaydında (`save.yaris.kazan`); gerçek koleksiyon (`save.dolap`) ve cüzdan değişmez. Çizimler bugünkü üslupla, kodla; bütün oyunun görsel planı ayrıca yapılacak.

| Ödül | Yer | Koşul (`AYAR`) |
|---|---|---|
| Rank çerçevesi ve rozeti (7 kademe) | Çerçeve, Rozet | İlk Ranked maçı; hep bugünkü kademeyi gösterir |
| Kış Işığı pelerini (6 basamak: Bronze ve Silver ortak, Gold … Challenger) | Sırt | 2026-12 sezonunda en az 1 Ranked maçı; sezon bitince en yüksek kademeye (`enIyi`) göre |
| Buz Camı pelerini (aynı 6 basamak; Buz Feneri teması, v0.99.120) | Sırt | 2027-01 sezonunda en az 1 Ranked maçı; aynı kural. Ocak'tan önce hiçbir yerde görünmez |
| Zafer bandı | Baş | 10 canlı galibiyet |
| Üç TAM gözlüğü | Yüz | Bir canlı maçta 3 kez üç TAM fırlatması |
| Tırmanıcı ipi | Sırt | Bir canlı maçı hiç düşmeden bitirmek |
| Rüzgâr miğferi | Baş | Canlı maçta bitişe 40 sn altında varmak |
| Işık çizgisi | Kombo izi | Başlangıç (bugünkü hız izi) |
| Kuzey şeridi | Kombo izi | Ranked'de Silver |
| Köz tozu | Kombo izi | 25 canlı maç |

- **Sayım:** galibiyet, rakip çıkınca ya da kopunca da sayılır. Öbür üç başarım yalnız biten maçta (bitiş ya da süre). Kendin çıktığın, koptuğun ve geçersiz maç hiç sayılmaz; bot ve kayıtlı koşu da sayılmaz.
- **Sezon kostümü:** istemci kendine veremez. Yalnız sunucunun rank yanıtından (`GET /tirman/rank` ya da maç sonu `rank` iletisi), sunucu yeni sezona geçince verilir. Sezon sürerken Ödüller listesinde "kazanılacak".
- **Çerçeve ve rozet** hep bugünkü kademeyi gösterir (karar 21/12).
- **Kartlar:** Ranked maç kartında ve sonuç kartında iki tarafın çerçevesi sunucudaki puandan gelir. Sıradan'da rakibin rank çerçevesi ve rozeti gösterilmez (doğrulanamaz).
- **Kombo izi:** üç TAM ve akış fırlatmasında, yalnız kendi Çıra'nda, en çok 0,4 sn; "hareketi azalt" açıkken yok. Rakibe gönderilmez.
- **Yeni sezon:** `odul.js` → `SEZONLAR`'a bir satır (ay, aile, ad, renkler), `odul-ciz.js`'e çizim eklenir. Vitrin takvim ayını (Türkiye saati) ya da sunucunun söylediği daha ileri sezonu gösterir; geçen sezonun kostümü yalnız kazanıldıysa görünür. Eklenmezse o ayın kostümü olmaz (hata vermez).

**Sezon sonu dağıtımı (v0.99.120; Worker 21/12/2026'da dağıtıldı).** `GET /tirman/rank` yanıtında `gecen: { sezon, mac, enIyi }`: `tirman_rank` tablosunda oyuncunun oynadığı en son eski sezon, yoksa `null`. Yeni tablo ve göç yok, yalnız okuma (istek başına bir satır daha). Oyuncu yeni sezonda Yarışma'yı açınca kostüm verilir; cihaz değişse de gelir. Sunucu dağıtılana dek istemci, sunucunun o sezon için verdiği son yanıtı kullanır. Sınır: 60 gün güncellenmeyen satır silinir (gizlilik temizliği), o yüzden 60 günden eski sonuç dönmez.

### Sunucuda saklanan ödüller (v0.99.128, Görev 51)

Kod `sunucu/src/tirman-odul.js`, kurallar istemciyle tek kaynaktan (`js/odul.js` → `artis`, `hak`), test `tools/tirman-odul-test.js`, göç `sunucu/goc/004-tirman-odul.sql`. Tablolar yokken (göç yapılmadan) her şey v0.99.127'deki gibi.

- **Tablolar:** `tirman_sayac` (kimlik başına bir satır: maç, galibiyet, bir maçta en çok üç TAM, düşmeden bitirilen, en kısa bitiş, son maçın kodu, güncelleme anı) ve `tirman_odul` (kimlik, ödül, değer, kazanıldığı an). Biten sezon `sezon-2026-12` adıyla ve en yüksek kademeyle yazılır; hangi kostüm olduğu istemcide, yani yeni sezonun kostümü için Worker dağıtımı gerekmez.
- **Sayım:** oda kararını verince yazar, istemcinin sayaç bildirdiği bir yol yok. Aynı maç iki kez sayılmaz; yazılamazsa 5, 10, 15 … sn sonra yeniden denenir. Rank yazımını ve sonuç iletisini bekletmez; oyuncuya ayrı `odul` iletisi gider. Ranked'de puan yazılmayan maç (şüpheli, günde 4. ve sonrası) sayılmaz.
- **Düşüş ve üç TAM sayısı** istemcinin özetinden gelir (`ds`, `sr`; yalnız tırmanmada). Sunucu bunları kendisi göremez: yalnız sınır koyar (azalmaz, üç TAM saniyede 1'den sık olamaz). Oynanmış istemci "Üç TAM gözlüğü" ile "Tırmanıcı ipi"ni hâlâ alabilir; çözümü girdi kaydını sunucuda yeniden oynatmak (v0.99.134'den beri gölge kipinde). Galibiyet, maç sayısı, süre ve sezon sunucunun kendi kararından.
- **Sıradan maçlar:** hesabı olan oyuncunun araması kimlik belgesini de taşır (hesap burada açılmaz). Belge alınamaz ya da geçersizse hata yok, misafir gibi oynar ve o maç sayılmaz. Aynı ağdaki iki oyuncunun ya da aynı hesabın iki sekmesinin maçı oynanır ama **sayılmaz** (kendine karşı ödül toplanmasın); telefonla denerken biri Wi-Fi, öbürü mobil veride olmalı.
- **Rakibe giden görünüm:** oda, kuşanılan eşyalardan sunucuda kayıtlı olmayan yarış ödüllerini atar. Rank çerçevesi ve rozeti yalnız bugünkü kademeyse geçer.
- **İstemci:** Yarışma açılınca `GET /tirman/rank` → `kazan` okunur ve deneme kaydındaki kopyanın yerine geçer (`save.yaris.kazan`, `hesap` alanı hesabın kısa özeti; kimliğin kendisi yazılmaz). Çevrimdışıyken son bilinen kopya kullanılır.
- **Misafir (Ranked'e giriş yapmamış):** sayaçlar ve başarımlar bugünkü gibi yalnız cihazda, Ödüller listesinin altında bu yazar. Kendi ekranında kuşanır, rakip görmez. Rank çerçevesi ve sezon kostümü zaten Ranked ister.
- **Misafirken giriş yapınca** cihazdaki sayaçlar sunucuya taşınmaz (doğrulanamaz), sunucuda sıfırdan başlar. O ana dek kazanılan ödüller silinmez: `kazan.misafir`'de kalır, yalnız o cihazda görünür. Hesap değişince eski hesabın ödülleri de böyle kalır. Cihazda oturum yoksa (yedek koduyla başka telefon) son bilinen ödüller görünür, sayım misafirdeki gibi sürer.
- **Saklama:** 60 günlük kural yalnız rank kaydında. Rank satırı silinmeden önce sezon kostümü ve Kuzey şeridi kalıcı tabloya geçer; geçmezse satır o gün silinmez. Sayaç ve ödüller **24 ay** hiç kıpırdamazsa silinir (`ODUL_SAKLA_GUN`); Yarışma'yı açmak süreyi yeniler. Silme isteğinde dört tablo temizlenir: `tirman_rank`, `tirman_sayac`, `tirman_odul`, `skorlar`.
- **Sınır:** hesap bugün anonim ve cihazda durur. Uygulama silinirse ya da telefon değişirse sunucudaki ödüller durur ama oyuncu o hesaba dönemez; bunu kalıcı giriş (Google/Apple, açık iş) çözer.
- **Dağıtım sırası:** önce göç 004 (`npx wrangler@4 d1 execute hoook-skor --remote --file=goc/004-tirman-odul.sql`), sonra Worker. Denetim: `/oda/saglik` → `odul: true`.

### Sunucuda oynatma, gölge kipi (v0.99.134, Görev 53)

Kod: kayıt ve oynatma `js/kayit.js` (istemci, sunucu ve testler aynı dosya), gölge kipi `sunucu/src/golge.js`, test `tools/kayit-test.js`, göç `sunucu/goc/005-golge.sql`. Motor istemciyle tek kaynaktan (`js/engine.js`, `js/kapisma.js`, `js/yaris.js`). Sıradan ve Ranked tırmanma birlikte; arkadaş odası ve öbür modlar değişmedi.

**Bugün ne yapar:** yalnız sayar. Maçın sonucunu, rankı ve ödülleri eskisi gibi istemcilerin özetleri ve `makul` denetimleri belirler. Oyunculara giden iletiler gölge kipi açık ve kapalıyken bayt bayt aynı.

- **Kayıt:** her girdi, kaçıncı motor adımında geldiğiyle yazılır (sağ basış, sol basış, bekleyen basışın kararı, bırakış). Konum ve saat yok. `k` iletisinin `g` alanı `[baş, metin, adım, imza?]`; protokol 3 kalır, eski sunucu alanı yok sayar, alanı göndermeyen eski istemci "kayıt yok" sayılır. Son paket kaydı baştan yollar, bağlantı dönünce de baştan başlanır: yolda kaybolan ileti tamamlanır.
- **Aynı sonuç:** motor sabit adımlı ve rastgele sayı çekmez. Tek fark `Math.sin` ve `Math.cos`'un son basamağıydı; yarış kuyuları (`def.yaris`) artık yalnız toplama ve çarpmayla hesaplayan kendi sin/cos'unu kullanır (`E.TRIG`, Math'ten farkı en çok 6e-12). Yarış dışı kuyularda motor v0.99.130 ile bit bit aynı: 181 kuyu (kısa bölümler iki yolculuk, Sonsuz, Kapışma modları), iki kural takımıyla.
- **Bot süreleri** (60 kuyu; tek tek koşular salınıma duyarlı olduğundan 240'ın 57'si değişti, dağılım aynı): kusursuz ortanca 43,01 → 42,97 sn, akış 52,84 → 53,44, temkinli 238,94 → 238,94 (56/60 ve 56/60 bitiren), değişken tepkili 218,51 → 218,51.
- **Dürüst koşuda yanlış ret:** 3000 gerçekçi koşuda (iki tepki profili, düşme ve boşa atışla; 2932'si bitirdi, 3895 düşüş, 19 560 üç TAM) 0. Aynı 3000 kayıt ikinci bir JS motorunda (Windows'un Chakra'sı; kendi `Math.sin`'i V8'inkinden 20 000 değerin 468'inde farklı) oynatıldı: 3000/3000 özet birebir aynı. Safari ve Firefox'un motorunda denenmedi. Kayıt ortanca 544, en çok 1189 harf; en uzun `k` iletisi 1348 bayt.
- **Dilimler:** iki tarafın koşusu maç sürerken ileti başına en çok 90 adım oynatılır (ilk 60 adımda 15, 240'a dek 30). Karar anında geride kalan iş ölçümde hiç olmadı.
- **Isınma:** 3-2-1 sayımında saniyede dört küçük dilimle motor imzası hesaplanır ve kod ısınır. Yerel `workerd`, 10 soğuk açılış, istek süresi (boş istek ≈2 ms dahil): ilk iki dilim ısıtmasız ortanca 15–23 ms, en çok 25–50; ısıtmalı ortanca 4, en çok 12. Isınma dilimleri ortanca 2–9, en çok 14. Sonraki dilimler ortanca 2,4, %99'u 6,6 ms altında. Bu bilgisayarın süreleri; Cloudflare'inki dağıtımdan sonra görülür.
- **Motor imzası:** motorun sayıları ve bütün halka türlerinden geçen 600 adımlık sabit bir koşunun özeti. İki tarafınki farklıysa (eski sürüm, `?h2=` ya da `?suzul=` denemesi, yuvarlaması farklı tarayıcı) oynatma atlanır, ayrı sayılır.
- **Maç bozulmaz:** oynatma, iletiler gittikten sonra ve hata yakalanarak çalışır. Hata olursa "oynatilamadi" sayılır. Oda nesnesi maç ortasında yeniden kurulursa (süre aşımı, dağıtım) o maçta bir daha denenmez; sessizlik saati ve Ranked özet sayısı düzeltilir, kimse yanlışlıkla kopmuş ya da şüpheli sayılmaz. Bir günde 20 başarısız taraf olursa ertesi güne dek hiç açılmaz. Elle kapatma: `wrangler.toml` → `[vars]` `GOLGE = "0"`.
- **Sayaç** (`golge_sayac`): gün × sonuç × kaba neden × tarayıcı ailesi (Safari, Chrome, öbür). Kimlik, ad, oda kodu, IP, tarayıcı adının tamamı ve kayıt metni yazılmaz. Okuma: `GET /golge/saglik`.

| Sonuç | Anlamı | Nedenler |
|---|---|---|
| `tuttu` | Her pakette özet sunucununkiyle aynı | |
| `tutmadi` | Ayrıldı; o taraf artık oynatılmaz | `bitis` (süre dahil), `yukseklik`, `dusus`, `uctam` |
| `kayit-yok` | Oynatılacak kayıt yok | `eski` (istemci göndermiyor), `eksik` (ileti kayboldu), `bozuk` |
| `motor-farkli` | İmza farklı | |
| `oynatilamadi` | Sunucu tarafı başaramadı | `hata`, `yeniden` (nesne düştü), `gec` |

  `gec` alanı: karar anında oynatması bitmemiş taraf sayısı (kural devreye girerse kararın bekleyip beklemeyeceğini gösterir).

- **Dağıtım sırası:** önce göç 005 (`npx wrangler@4 d1 execute hoook-skor --remote --file=goc/005-golge.sql`), sonra Worker. Tablo yokken oynatma hiç açılmaz. **`js/engine.js`, `js/kapisma.js`, `js/yaris*.js` ya da `js/kayit.js` değişince Worker da dağıtılmalı;** yoksa imzalar ayrılır ve maçlar `motor-farkli` sayılır (oyun etkilenmez).
- **Dağıtımdan sonra deneme (v0.99.136):** `node tools/canli-uctan.js canli golge` hesap açmadan iki kayıtlı Sıradan koşusu yollar ve sayaçta "tuttu"nun iki arttığına bakar (≈1 dk; tavanı 43 sn, gerçek oyuncuyla eşleşmez). `canli` olmadan yerel sunucuda koşar.
- **Dağıtımdan sonra bakılacaklar:** Cloudflare → Durable Objects → `Oda` → Metrics, dağıtımdan önceki günle karşılaştırılır. GraphQL'de işlemci toplamı `durableObjectsPeriodicGroups` → `sum { cpuTime }`, ileti sayısı `durableObjectsInvocationsAdaptiveGroups`; ikisinin oranı ileti başına ortalamadır. Süre aşımı kayıtta `exceededCpu`, bizde `oynatilamadi:yeniden` olarak görünür. Cloudflare belgesi Durable Object için ücretsiz planın sınırını açıkça yazmıyor (genel satır 30 sn, ücretsiz Worker satırı 10 ms).
- **Gizlilik:** dokunuş kaydı sunucuya gider, yalnız maç sırasında bellekte durur, saklanmaz; geriye kimliksiz günlük toplamlar kalır. toplamlar 90 gün sonra silinir (`index.js` → `temizle`, `SAKLA_GOLGE_GUN`). `privacy.html` §4 ve §10 bunu v0.99.135'ten beri yazıyor; Worker bu sürümden dağıtılır.
- **Karar (Fable, Basamak 1):** gölge kipi bitince sunucunun oynattığı sonuç geçerli olur; kaydı gelmeyen ya da okunamayan taraf terk etmiş sayılır. Bu kural henüz yok.

## Açık işler

- Uzunluk telefonda `?boy=` ile denenecek (§127 telefon testi).
- Canlı maç iki telefonla denenecek (§128), Worker dağıtıldıktan sonra.
- Süre tavanı değeri (90 sn başlangıç) telefon denemesinden sonra seçilecek.
- Yeniden: bugün yeni arama (aynı rakiple rövanş yok); rövanş istenirse ayrı iş.
- Ranked için koşu doğrulaması: sunucuda oynatma gölge kipinde (v0.99.134, yalnız sayar). Sayılar temizse kural devreye girer (Basamak 3).
- Ağır çekim: oyununu yavaşlatıp oynayan yakalanmaz, çünkü kayıt adım sayar. Sunucu gerçek saatle koşu saatinin farkını ölçebilir; ayrı iş.
- Geçerli girdi üreten bot: oynatma onu da doğrular. Tepki süresi ve düzen ölçümü gibi başka bir yol ister; ayrı iş.
- Ranked iki telefonla denenecek (§130). v0.99.116 Worker'ından sonra telefonlar ayrı ağda olmalı (biri Wi-Fi, öbürü mobil veri).
- Göç 002, göç 003 ve v0.99.116 Worker'ı 21/12/2026'da dağıtıldı (`tirmanRanked: true`, günlük temizlik 04:17).
- Mağaza başvurusundan önce: App Store etiketinde "kullanıcıya bağlı mı" yanıtına yeniden bakılacak (`docs/magaza/veri-guvenligi.md` §2).
- Ranked'de kendine karşı oynama: temel önlemler var (v0.99.116); farklı ağdaki iki cihazla ya da yeni hesap açarak hâlâ aşılabilir.
- Yarış ödülleri telefonda denenecek (§132).
- Ranked herkese açılmadan: kalıcı giriş (Google/Apple; bugün yalnız anonim hesap, cihaz silinirse rank kaybolur), sezon sonu ödülü ve sıralama tablosu.
- Öğretim yolu telefonda denenecek (§129): hangi derste takılınıyor, metinler anlaşılıyor mu.
