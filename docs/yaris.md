# Tırmanma yarışı · ilk adım (v0.99.110, Fable Görev 38)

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

Ölçüt (Fable 21/12): zor yol hatasız geçene ≥ ~0,5 sn kazandırmalı, hata yapana kaybettirmeli. **Bugün hiçbir çatal ikisini birden tutmuyor.** catal-kor kusursuza kazandırıyor ama hatalıya da kaybettirmiyor; catal-yay yakın (+0,4) ama hatalı örneği 1. Neden: hız 2'de sık halka zinciri zaten en hızlı yol; zamanlama isteyen öğe (sarkaç, kor, yay) hatasız oyuncuya bile çok az kazandırıyor. Denenen ve tutmayan biçimler (seyrek sütun, yay sütunu, menzil dışı halka + bekleme, sarkaç sütunu) çalışma notlarında; hiçbiri ölçütü geçmedi. Karar Fable'da.

## Araçlar

- `node tools/yaris-test.js`: havuz, bağlantı kuralı, tohum belirliliği, 200 tohumda dizilim kuralları, Kapışma modları aynı, yumuşak dönüş, her parça tek başına ve her ikili komşulukla bitirilebilir (kusursuz ve hatasız temkinli), sayfa, anahtar, sözlük.
- `node tools/yaris-olcum.js 50` (uzunluk ve adalet; `BOY=birim`, `MODEL=kusursuz,akis`, `TEMKINLI_TOHUM=10`, `HIZ2=0`, `KANCA2=0`, `JSON=dosya`), `CATAL=1 … 10` (çatal tablosu), `PARCA=1` (her parça tek başına).
- `node tools/yaris-serit.js [tohum] [dosya.svg]`: bir kuyunun baştan sona tek görüntüsü.

## Açık işler

- **Çatallar ölçütü tutmuyor** (yukarıda). Karar: çatallar kalsın mı, yeniden mi tasarlansın, yoksa hız 2'de çatal yerine başka bir seçim mi?
- **Yavaş iki oyuncunun maçı ~200 sn sürer** (temkinli bot 1640 m'de 240 sn). Törehan'ın kararı: rank'a göre kuyu boyu mu, süre tavanında yüksekte olan mı kazanır? Bu sürümde çözülmedi.
- Uzunluk telefonda `?boy=` ile denenecek (§127 telefon testi).
- Rakip, eşleşme, ödül, rank ve canlı yarış sonraki adımlar.
