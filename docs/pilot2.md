# İlk bölge oynanış pilotu 2 (Görev 109)

Açma: `?pilot2=1` (oturum boyunca kalır), `?pilot2=0` kapatır. Varsayılan kapalı. Kod: `js/pilot2.js`; test `node tools/pilot2-test.js`.
Kapsam: Hikâye 1–10. Günlük, Haftalık, Kapışma ve yarış kuyuları aynı. Törehan telefonda deneyip onaylamadan açılmaz.

## Karar geçmişi
- 31/12/2026, v0.99.215: panelden ve duvardan sekme, eğimli tahta. 01/01/2027 telefon testi: top gibi sekme istenmedi ("kor gibi davranalım"). Hepsi kaldırıldı.
- 01/01/2027: "Kor tutuşsun". Panel sekmez, tutuşturur.

## Kor paneli ve tutuşma (109-A2)
- Yüzünde kor rengi ışık çizgisi olan ahşap panel. İpsizken değen Çıra tutuşur: yatay yön dönmez, yukarı hız 300 artar ve en az 520 birim/sn olur.
- Alevliyken kanca menzili %25 uzar (300 → 375). İlk tutunuşta ya da 1,5 sn sonra biter. Bir uçuşta bir kez; zincir yok. Hız tavanı, kanca hızı, akış aynı.
- Kor paneli kanca hedefi değildir, kanca seker: motor için taş, çizim ve tutuşma için ahşap (`korPanel`, `panelMi`).
- Çizgisiz ahşap (7, 8 ve 9'un kendi panelleri) bugünkü gibi kanca tutar, tutuşturmaz. Hepsi kancasız yapılınca bu üç bölüm bitmiyordu: oradaki paneller bölümün tutunma yerleri.
- Çıplak duvar bugünkü oyunla birebir aynı.
- Menzil motorda `CFG.HOOK_MAX`'tan okunur. `adim` onu yalnız alevliyken büyütür; tutununca, sönünce, bölüm değişince ve oyundan çıkınca 300'e döner. Test başka hiçbir yolda 300 dışında değer görülmediğini sınar.
- 1 ve 2 panelsiz. Öğretim satırı 3'te, ilk kor panelinin yanında.

Kazanç (bot; insan değil): `node tools/pilot2-olcum.js`. Panele bilerek uçan orta oyuncu 3, 4, 5, 6, 9 ve 10'u %4–11 kısaltır; payın çoğu erken bırakmaktan gelir. Panelden haberi olmayan yavaşlamaz.

## Zor geçit (109-B, `GECIT`)
- Bölüm başına bir geçit, hemen altında tek fener. Tutunan ya da üstünden geçen yakar. Düşünce 0,4 sn sonra fenerden sürer; süre akar, atışlar sayılır.
- Türler: geniş boşluk (1, 2, 5), alevle aşılan boşluk (3, 6, 7), kopan halkalar (4), kor paneli + kopan halka (8, 9, 10). Alevsiz geçmek her yerde mümkündür.
- Kopan halka tutununca 0,4–0,5 sn sonra düşer, 1,8 sn sonra yerine gelir.
- Geçitte kurtarma kancası yok; dışında bugünkü gibi. Geçince kısa ışık ve iki nota.
- 8–10'da her sıradaki halka, bir öncekinde asılıyken 360×640'ta ekranda ve üst çiplerin altındadır: en çok 286 birim yukarıda, sol yarıda 262 (test). 3 ve 6'nın varışı kalkışta kısa ekranda görünmez.

## Zorluk eğrisi (109-C)
- **1–3:** kaçıran kalkış halkasını yeniden tutar.
- **4–7 (`kk`):** kalkış halkası atlayınca kopar, kaçıran fener halkasına iner.
- **8–10 (`kk`, `dus`):** kalkışın 50 birim altına inen düşmüş sayılır, 0,4 sn sonra fenerden sürer; geçit baştan hazır.
- `tasi`: geçitteki bir halkanın yeri değişir. Geçidin dışındaki en geniş aralık bugünkünü geçmez (test).

Ölçü: `node tools/egri-olcum.js 130`. Bölümü baştan sona oynayan hatalı elli bot (insan değil), iyi bırakış anından rastgele şaşar (usta 40, orta 70, acemi 110 ms). Temiz = hiç sönmeden bitirme.

| Bölüm | usta temiz | orta temiz | acemi temiz | acemi dönüş, ort. / en çok | orta, tutuşan |
|---|---|---|---|---|---|
| 1–7 | %100 | %100 | %100 | 0 / 0 | 3: %52 · 6: %47 · 7: %16 |
| 8 | %95 | %77 | %72 | 0,5 / 5 | %55 |
| 9 | %92 | %68 | %58 | 0,8 / 5 | %46 |
| 10 | %92 | %68 | %48 | 1,0 / 6 | %53 |

Üç bot da her bölümü bitirir. Hedefi beklemeden basan oyuncunun kancası panele saplanmaz; sonucu orta oyuncuyla aynı.
Fenere varmadan sönen koşu oyundaki gibi baştan başlar. Ölçüm eskiden bunu "bitmedi" sayıyordu (6'da acemi %1); takılma değildi.
`tools/gecit-olcum.js` geçidi fenerden, tek başına dener; bölümün zorluğunu göstermez.

## Madalya
Fenerden dönen Kusursuz'u, dolayısıyla üçüncü yıldızı alamaz (bugünkü kural, `!sim.donus`). Eşiklere dokunulmadı.

## Yalıtım
Ayrı kayıt (`kuyu.pilot2`), ilk 10 bölüm baştan açık. Ateşböceği, görev, pass, sıralama, canlı maç yok. Motor dosyaları değişmedi: `KOSU_MOTOR` aynı, Worker dağıtımı gerekmez.
