# Açıklanamayan test hataları

Tam turda çıkıp nedeni bulunamayan hatalar burada sayılır. Bunlar binme-test'in "geçici" saydıklarından (0,7 sn sonraki ikinci ölçümde geçenler) ayrıdır; her yayın raporunda ayrı sayıyla bildirilir. Yinelenirse ilgili iş ayrıca açılır; o zamana kadar ölçüt gevşetilmez, öğe ölçümden çıkarılmaz.

**Sayaç: 1**

## 1 · Haritada 66. bölümün numarası (01/01/2027, v0.99.216 ilk turu) · nedeni bulunmadı

- **Satır:** `karşıtlık (kilitli) · takim · harita · 66 · 1.2 < 3 · 17 px · tr 360×640` (binme-test, 1 hata / 1707 denetim). İki ölçümde de çıktı.
- **Etkisi:** 0.99.216 harita koduna ve stiline dokunmuyor, yeniliği yalnız `?pilot2=1` arkasında; ihlal oyuncuya görünen bir hata olsa bile bu sürümden gelmiyor.
- **Denenenler (hiçbirinde yinelenmedi):**
  - yalnız harita, takım görünüşü, 3 kez;
  - turdaki sırayla haritaya kadarki 18 ekran (takım, tr), 39 denetim;
  - işlemci 14 kata kadar yavaşlatılmış (kayıt farklıydı: harita 61 yerine 65'te açıldı), harita kaymadı;
  - sahte saatle gece yarısı geçişi (tur 31/12'yi 01/01'e bağlayan gece koştu), harita kaymadı.
- **Tahmin (kanıtsız):** harita o an yaklaşık 60 px kaymıştı ve numara üst çubuğun krem ipine denk geldi. 66 olağan hâlde üst çubuğun arkasında kalır, ölçülmez.
- **Bundan sonra:** `node tools/binme-test.js <klasör>` ihlal çıkınca ekranın resmini o klasöre yazar; tam tur bunu hep verir (klasör depo dışında).
