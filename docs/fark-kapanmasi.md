# Kapışma'da fark kapanması · ölçüm ve öneri (v0.99.88, Fable Görev 25 B)

Bu sürümde yalnız ölçüm ve deneme var. Kural canlıya açılmadı ve Ranked'e girmedi.

## Kural taslağı

- Gerideki tarafın **ustalık itişleri** farka göre güçlenir. Çarpan: `1 + min(tavan, fark / F)`. Fark yoksa (önde ya da eşitse) etkisizdir.
- **Kapsam:** motorun `itis` olayı (TAM bırakış, alev, çark itişi, makara itişi), hız halkası (`boost`) ve yay. CLAUDE.md §3'teki "Halka ustalığı" ve "İtişler yalnız ustalıkla gelir" maddeleriyle aynı küme.
- **Bedava hız yok:**
  - Ustalık yapmayan hiçbir şey kazanmaz.
  - İp çekme hızı (`CFG.REEL` 760) ve hız tavanı (`MAXV`, 30 Saniye'de `def.maxV`) aynı kalır. Ek itiş tavana takılırsa boşa gider.
- **Farkın ölçüsü:** Yarış ve Sudan Kaç'ta yükseklik farkı (m). 30 Saniye'de puan farkı × 3 (puan = hız + yükseklik ÷ 3, yani m karşılığı).
- **Kod:** `js/kapisma.js` → `FARK`, `farkCarpan`, `Mac.farkAyarla`, `Taraf.farkItis`.
  - Motor (`engine.js`) değişmedi. Ek hız, olaydan sonraki adımda Kapışma katmanında eklenir.
  - Rastgele sayı çekmez.
  - Ağ maçlarında (canlı, oda) `Mac` bunu yok sayar.
- **Deneme parametresi:**
  - `?fark=1` = tavan %15, F 100 m (öneri). `?fark=2` = tavan %22, F 100 m. İkisi de yalnız Yarış ve Sudan Kaç'ta (öneri 2). `?fark=0` kapatır.
  - Oturum boyunca kalır ve yalnız **Sıradan bot maçında** çalışır. Ranked, canlı ve oda bugünkü kuralla oynanır.
  - Üstte "deneme: fark 1/2" işareti görünür. Deneme maçları ölçüme gitmez.

## Taban aynı

Parametresiz çıktılar değişiklikten önce ve sonra `cmp` ile karşılaştırıldı; hepsi **birebir aynı**:
- `node tools/bot.js`
- `nisan.js` ("kurala aykırı" 0)
- `spam.js`
- `oyuncu.js`
- `kapisma-olcum.js`
- `oda-test.js`

`kapisma-olcum` tabanında da şu satır var: `SORUN: otuz: tek taraf 1 maç kazandı (Acemi)`, çıkış 1. Bu bu görevden önce de vardı (bacb024/abaaa62 tabanı), değişmedi.

## Ölçüm

Komut: `node tools/fark-olcum.js [N] [mod] [F listesi]`.
- Maçlar bot-bot ve oyundaki elenmiş tohum havuzundan.
- Uzun ölçümde (N > 64) bot kararlarının tohumu tur tur değişir.

Ölçütler:
- **Öndeki kazandı:** maçın yarısında önde olan kazandı mı (beraberlik ve eşit durum sayılmaz).
- **Geri dönüş:** kazanan, 5. saniyeden sonra en az 15 m (30 Saniye'de 5 puan) geride kalmıştı.
- **Son fark:** Yarış'ta kaybedenin kalan metresi, Sudan Kaç'ta yükseklik farkı, 30 Saniye'de puan farkı.
- **Güçlenen itiş/maç:** iki tarafın (soldaki / sağdaki) maç başına güçlenen itiş sayısı.

### Yakın güç: Orta–Orta, 192 maç / mod

| Mod | Ayar | Öndeki kazandı | Geri dönüş | Son fark ort / ortanca / %90 |
|---|---|---|---|---|
| Yarış | kapalı | %75 (132/176) | %44 (85) | 28,8 / 24 / 58 m |
| Yarış | %8, F 100 | %70 (123/176) | %43 (83) | 24,1 / 20 / 52 m |
| Yarış | **%15, F 100** | **%64 (110/171)** | %47 (91) | **22,4 / 16 / 49 m** |
| Yarış | %22, F 100 | %69 (120/173) | %48 (93) | 20,1 / 13 / 45 m |
| 30 Saniye | kapalı | %72 (134/185) | %53 (101) | 11,3 / 9 / 22 puan |
| 30 Saniye | %8, F 100 | %73 (136/186) | %56 (108) | 10,8 / 8 / 24 puan |
| 30 Saniye | %15, F 100 | %76 (135/178) | %58 (111) | 11,0 / 8 / 23 puan |
| 30 Saniye | %22, F 100 | %71 (127/180) | %60 (115) | 10,3 / 8 / 22 puan |
| Sudan Kaç | kapalı | %75 (131/175) | %36 (70) | 25,8 / 20 / 52 m |
| Sudan Kaç | %8, F 100 | %72 (125/173) | %43 (82) | 24,1 / 21 / 50 m |
| Sudan Kaç | **%15, F 100** | **%63 (102/161)** | %47 (90) | 21,2 / 18 / 46 m |
| Sudan Kaç | %22, F 100 | %64 (108/169) | %51 (98) | 20,0 / 15 / 45 m |

**F 400 karşılaştırması** (40 maç): Yarış ve Sudan Kaç'ta Orta–Orta %78 / %69 ile kapalıya yakın. Tavan %15 ve %22 aynı sonucu veriyor, çünkü fark çoğu zaman 60 m'nin altında kalıyor ve çarpan tavana varmıyor. F 400 neredeyse etkisiz.

### Güç farkı (40 maç / mod / ayar)
Usta–Orta ve Usta–İyi'de hiçbir ayar kazananı değiştirmedi.

| Eşleşme | Mod | Kapalı | Ayarlı (6 ayar) |
|---|---|---|---|
| Usta–Orta | hepsi | 40-0 | 40-0 |
| Usta–İyi | Yarış | 40-0 | 39-1 – 40-0 |
| Usta–İyi | 30 Saniye | 40-0 | en çok 39-1 |
| Usta–İyi | Sudan Kaç | 40-0 | 40-0 |

- Son fark biraz kısalıyor; örneğin 30 Saniye Usta–İyi 181 → 140–160 puan.
- Ustalık hâlâ belirleyici. Kural farkı kapatan bir lastik değil, yakın maçta son dakikayı açan küçük bir rüzgâr.

### Spam (dikkatli Orta'ya karşı; 128 maç / mod)

| Mod | Kapalı | %15, F 100 | %22, F 100 | Güçlenen itiş/maç (spam / Orta) |
|---|---|---|---|---|
| Yarış | 127-1 | 128-0 | 128-0 | 0,6–0,7 / 9,5 |
| 30 Saniye | 128-0 | 128-0 | 128-0 | 0,6–0,8 / 13 |
| Sudan Kaç | 118-10 | 116-12 | 113-15 | 0,6 / 16,5 |

- **Spam bundan yararlanmıyor.** Maç başına ~0,6 güçlenen itiş alıyor, dikkatli oyuncu 9–16. Kazanma sayısı artmıyor; Sudan Kaç'ta geride kalan dikkatli oyuncu biraz kazanıyor.
- **Ayrı bulgu (bu görevin konusu değil, bugün de böyle):** spam, *temkinli* Orta botunu Kapışma'da kural olmadan da açık farkla yeniyor.
  - `kapisma-olcum` yalnız spam ile akış botu (İyi) eşleşmesini denetliyor; o eşleşmede spam kaybediyor.
  - Temkinli oyuncuya karşı spam'in üstünlüğü ayrı bir oynanış sorusu (nişan ve "karar önemli" ilkesi); Fable'a not.

## Öneri

1. **Tavan %15, F 100 m (`?fark=1`), yalnız Yarış ve Sudan Kaç.**
   - Yakın maçta öndekinin kazanma oranı %75 → %63–64 düşüyor; son fark ~%20–25 kısalıyor.
   - Güç farkında sonuç değişmiyor. Spam yararlanmıyor.
   - Çarpan 15 m geride tam %15'e varıyor; daha küçük farkta orantılı.
2. **30 Saniye'de kapalı.** Etkisi ölçülemiyor (%72 → %71–76, gürültü içinde). Puan tek bir en yüksek hız anıyla belirleniyor ve geride olmak o anı büyütmüyor. Açmak yalnız karmaşa ekler.
3. **%22 kullanılmasın.** Son farkı biraz daha kısaltıyor ama öndeki/geri dönüş oranında %15'ten iyi değil. Hissedilir "itilme" riski var.
4. **Önce telefon denemesi:** `?fark=1` ile Sıradan bot maçları (telefon testi §107). Sonra canlıya açılış protokol 4 kapısında.

## Canlıya açılış için gerekenler (protokol 4 kapısı; bu görevde yapılmadı, protokol 3 dosyalarına dokunulmadı)

İki istemcinin aynı kuralı uygulaması için:

1. **Protokol alanı:**
   - p4 = p3 + fark kuralı (+ su hızı ve fırlatma, aynı kapı).
   - İstemci kuyruk ve odaya p4 bildirir. Sunucu yalnız iki koltuk da p4 ise `basla`'ya `fark: { tavan, F }` yazar; biri p3 ise kural kapalı.
   - Kural sunucudan gelir, istemci kendi sabitini kullanmaz.
2. **Worker:**
   - `kuyruk-cekirdek.js` ve `oda-cekirdek.js` p4'ü tanır, `PROTOKOL_DESTEK` 4'ü içerir, `basla` alanı eklenir.
   - `/oda/saglik` 4'ü bildirir.
   - Eski istemciler p3 ile oynamaya devam eder.
3. **Sürüm kapısı:** `kapisma-ag.js` → `ODA_FARK` bayrağı. Worker dağıtılana dek istemci p3 gönderir (`ODA_PUAN` ve `ODA_MAKARA` kalıbı).
4. **Fark kaynağı ve gecikme:**
   - Canlıda her istemci rakibi ağdan gecikmeli görür (0,1–0,3 sn, en çok `GECIKME_UST` 3 sn).
   - Çarpan, rakibin son **onaylı örneğinden** hesaplanmalı (`AgKaynagi` örnekleri; çizim ara değeri değil).
   - Kararlı olsun diye en çok 0,5 sn'de bir güncellenmeli.
   - Gecikme farkı küçük ve iki yönde aynı yanlılıkta.
5. **Günlük ve doğrulama:** ileride sunucu doğrulaması için çarpan değişimleri dokunuş günlüğüne yazılmalı (`gunluk`'e `[t, 'f', çarpan]`).
6. **Sunucu makullük sınırları:** `makul()` → `UST.hiz` (3000 / 9000) ve `UST.tirmanis` (170 / 320 m/sn) %15 ek itişle de aşılmıyor (hız tavanı aynı), değişmesi gerekmez. p4 ile yeniden ölçülmeli.
7. **Ranked:** karar gereği Ranked'te kural yok. p4'te de `basla.fark` yalnız Sıradan kuyruğunda.

## Telefon testi

`docs/telefon-testi.md` §107.
