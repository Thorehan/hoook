# Kanca 2 denemesi (Görev 34–35, v0.99.105–107)

Törehan'ın 15/12 nişan kararının ilk adımı: yeni kanca seçimi ve yumuşak düşüş. Yalnız gizli denemede; kapalıyken oyun bugünkü gibi.

## Açma, kapama, kayıt
- `?kanca=2` açar (bu cihazda kalır, `localStorage hoook.kanca`), `?kanca=0` kapatır. Node'da `KANCA=2`. Worker'da kapalı.
- `?suzul=N` / `SUZUL=N` düşüş sınırı (60–2000 birim/sn, 0 kapatır; sekme boyunca). Öntanımlı: sınır yok (v0.99.130). Geçersiz değer yok sayılır.
- Kayıt ayrı: `kuyu.kanca2`, ilk açılışta gerçek kaydın kopyası. Gerçek kayda, hayaletlere ve bekleyen gönderim kuyruklarına yazılmaz. Yedek kodu gerçek kayıttan alınır. Pilotla birlikte açılırsa `kuyu.kanca2.pilot`.
- Sunucuya hiçbir şey gitmez (`js/online.js` → `kancaAcik`: `acik()` ve `getir()`; `js/oda.js`, `js/canli.js`): skor, tablo, ölçüm, deneme grubu, oda, canlı eşleşme. Sıradan Kapışma bota düşer, Sıralama "kapalı" görünür.

## Kural (`js/engine.js` → `aimK2`)
1. Aday: yalnız yukarıdaki (tutunulan noktadan, havadaysan Çıra'dan 30 birimden fazla) ve menzildeki (hattı açık) hedefler. Aşağıya hiç atılmaz.
2. Taraf Çıra'ya göre; yatayda ±40 içindeki hedef iki yanın da adayı.
3. Basılan yanda aday yoksa boşa atış.
4. Birden fazlaysa o kenara en yakını (aynı hizada, 0,5 birim, Çıra'ya yakın olan). Kenardakinin hattı kesikse aday değildir, sıradaki alınır.
5. Boşa atış: bugünkü açı ve ses; hiçbir hedefe takılmaz (taş ve ahşaptan seker); akış biter; dönene kadar yeni atış yok. Bölümlerdeki 0,4 sn kilit ve Maden'den sonra ipin bırakılması bugünkü gibi.
6. Erken basış 0,08 sn: hedef basışta sabitlenir, menzile girince atılır, girmezse boşa. Giriş tamponu da toplam 0,08 sn.
7. Hedefin üstüne basma yok (fare ve kalem dahil).
8. Kutu: yalnız bölümlerde, asılıyken, o yanda yukarı aday yoksa alttaki kutu.
9. Kurtarma kancası bugünkü koşulla; beklemeden önce gelir.

Karar tek yerden: `E.aim` + `E.k2Bekle` (oyun, bot, tampon); araçlar `E.k2BekleKos`.

| Sabit (`CFG`) | Değer |
|---|---|
| `K2_BEKLE_SN` | 0,08 |
| `K2_YAKIN_V` | 40 |
| `K2_YUKARI` | 30 |
| `K2_SUZUL_V` | 0: sınır yok (v0.99.130; önce 460, ilk 420) |

**Süzülüş** (`k2Suzul`; öntanımlı kapalı, `?suzul=N` ile): ipsiz düşüşte yerçekimi `1 − (hız/sınır)²` ile azalır; sınırdan hızlıysa yumuşakça frenler. Yükseliş, yatay hız, ip ve yay süzülmesi aynı.

**Nişan yardımı** (Törehan, 27/12, v0.99.199): halka işaretleri, boş yandaki × ve sıradaki halka önizlemesi **her yerde**; nişan çizgisi yalnız Hikâye 1–6'da (`game.js` → `nisanYardim`) ve derslerde. İşaret koşunun sonuna dek göründüğü için durgundur: halka büyüyüp küçülmez, dönmez, biraz daha ince ve soluktur. Karşılaştırma: `?isaret=0` işaretleri de 1–6 ve derslerle sınırlar (cihazda kalır), `?isaret=1` geri açar. Her yerde kalan: kurtarma kancasının işareti ve boşa atıştan sonraki "bu tarafta yok".

## Süzülüş kalktı (Görev 54, v0.99.130)
Törehan 22/12'de telefonda denedi: "süzülme çok yavaş, eski hâline dönsün ya da eski hâline yakın hızda olsun." Sınır kalktı: ipsiz düşüş canlı oyununkiyle bit bit aynı (`tools/kanca2-test.js`), 1,2 sn'de 1000 birim/sn'yi geçer (460'ta takılıyordu).

Sonsuz, ortalama metre (100 tohum ± standart hata; ayraçta ilk 8 tohum; düşünen 8 tohum):

| Bot | Bugünkü kural | Kanca 2, 460 | **Kanca 2, sınırsız** |
|---|---|---|---|
| rastgele | 500 ± 33 (587) | 487 ± 35 (544) | **235 ± 18 (319)** |
| sırayla | 1519 ± 126 (1161) | 1567 ± 110 (1274) | 910 ± 66 (1054) |
| sırayla, uzun | 708 ± 55 (775) | 801 ± 58 (662) | 626 ± 59 (390) |
| düşünerek | 16013 | 15569 | 15453 |

Düşünmeden basan artık eski kuralın yarısı kadar ilerliyor, düşünen aynı yerde: Görev 34'ün hedefi süzülüş kalkınca tuttu. Yarış ve hız 2 ölçümleri: `docs/yaris.md`, `docs/uyarlama.md`.

**Fener ışığı (`?cila=1`) fiziğe dokunmuyor:** aynı dokunuşlarla cila açık ve kapalı dört gerçek sayfa koşusu (13 ve 45, anahtarsız; 13 kanca 2, 45 hız 2) her adımda aynı konumda.

**Dikkat:** denemeler cihazda kalır. Bir kez `?kanca=2`, `?hiz=2` ya da `?yaris=2` açılmışsa sonra yalnız `?cila=1` yazınca da açıktır. Hepsini kapatmak için `?kanca=0&hiz=0&yaris=0`; `?yaris=2` açıkken tek başına `?kanca=0` yetmez.

## Süzülüş sınırı: önceki ölçüm, neden 460'tı (v0.99.107)
Törehan telefonda denedi: boş atışlar iyi, spam azalmış, 420 ile 600 arasında karar vermedi. Fable'ın ölçütü: (1) düşünen bot bütün bölümleri bitirir, süresi ve Sonsuz mesafesi 420'dekinden en çok %3 kötü; (2) rastgele basanın Sonsuz mesafesi eski kuraldaki 587 m'nin altında; ikisini sağlayan en düşük değer.

Sonsuz, ortalama metre, ilk 8 tohum (ayraçta 100 tohum ± standart hata; düşünen hep 8 tohum, 600 sn'de kesilir):

| Bot | Eski kural | 420 | **460** | 500 | 540 |
|---|---|---|---|---|---|
| rastgele | 587 (500 ± 33) | 807 (619 ± 44) | **544 (487 ± 35)** | 424 (537 ± 35) | 584 (462 ± 32) |
| sırayla | 1161 (1519 ± 126) | 1047 (1444 ± 111) | 1274 (1567 ± 110) | 1598 (1627 ± 122) | 1262 (1546 ± 116) |
| sırayla, uzun | 775 (708 ± 55) | 859 (775 ± 62) | 662 (801 ± 58) | 421 (714 ± 64) | 663 (734 ± 56) |
| düşünerek | 16013 | 15629 | 15569 (−%0,4) | 15661 | 15631 |

Hikâye 1–166, geçen koşu · ortanca süre:

| Bot | 420 | **460** | 500 | 540 |
|---|---|---|---|---|
| temkinli | %100 · 30,9 sn | %100 · 31,0 | %100 · 31,0 | %100 · 31,0 |
| temkinli, %5 hata | %100 · 32,5 | %100 · 32,9 (+%1,2) | %100 · 33,1 | %100 · 33,0 |
| akış, %5 hata | %99 · 8,4 | %98 · 8,3 | %99 · 8,4 | %98 · 8,3 |

Bitmeyen bölüm hiçbirinde yok; aynı tohumda süre oranı hepsinde 1,00. **460 iki ölçütü de sağlayan en düşük değer.** Çekince: 8 tohumluk ortalama oynak. 100 tohumda da rastgele basan 460'ta eski kuralın altında (487'ye karşı 500) ama fark ölçüm payının içinde: "eskisinden iyi değil" denebilir, "belirgin kötü" denemez. Sırayla basan hiçbir sınırda eskisinden belirgin kötü değil.

Yeniden ölçmek için (sırayla): `SONSUZ=100 KANCA=2 SUZUL=460 node tools/spam.js` · `MODEL=temkinli0,temkinli,akis SUREC=1 SUZULLER=420,460,500,540 node tools/kanca2-olcum.js`.

## İlk ölçüm, süzülüş 420 ile (v0.99.105, `node tools/kanca2-olcum.js`, bölüm 1–166, aynı tohumlar)
geçti: 300 sn içinde kovaya varan koşu · süre: geçenlerin ortancası · boşa: boş atış / atış.

| Bot | Bugün | Kanca 2 | Kanca 2, süzülüşsüz |
|---|---|---|---|
| temkinli | %100 · 30,7 sn · %0 | %100 · 30,9 sn · %0 | %100 · 30,9 sn · %0 |
| temkinli, %5 hata | %100 · 32,0 · %4,0 | %100 · 32,5 · %4,4 | %100 · 33,7 · %4,5 |
| akış, %5 hata | %97 · 8,0 · %1,6 | %99 · 8,4 · %2,2 | %100 · 8,5 · %2,2 |
| yavaş, %5 hata | %100 · 74,6 · %4,0 | %100 · 75,5 · %4,0 | %100 · 77,6 · %3,9 |
| **spam, sırayla** | %86 · 26,6 · %13,4 | %86 · 33,0 · %46,5 | %69 · 43,1 · %45,4 |
| **rastgele** | %70 · 45,9 · %21,4 | **%78** · 53,8 · %35,6 | %41 · 63,8 · %34,2 |
| spam, uzun tutan | %6 · 10,0 · %1,4 | %5 · 12,7 · %43,6 | %2 · 17,1 · %38,2 |

Aynı tohumda süre oranı (kanca 2 / bugün, ortanca): akış 1,03 · yavaş 1,00 · spam 1,15 (süzülüşsüz 1,69).

Sonsuz kuyu, ortalama metre (`tools/spam.js`, 8 tohum):

| Bot | Bugün | Kanca 2 (420) | Sınır 600 | Süzülüşsüz |
|---|---|---|---|---|
| sırayla | 1161 | 1047 | 1172 | 1054 |
| rastgele | 587 | **807** | 275 | 319 |
| sırayla, uzun | 775 | 859 | 575 | 390 |

**Hedef tutmadı:** süzülüş 420 ile rastgele basmak bugünden kötü değil; boşa atış 1,7–3,5 katına çıkıyor ama yavaş düşüş hatayı geri veriyor. Kuralın kendisi (süzülüşsüz) rastgele basanı belirgin kötüleştiriyor. Sırayla hızlı basan Sonsuz'da hiçbir ayarda belirgin kötüleşmiyor.

**Bitmeyen bölüm:** yok. 1–166'nın hepsini (ve gizli 167–206'yı) birden çok düşünen bot bitiriyor. 16. bölümü akış botu ne bugün ne kanca 2 ile bitirebiliyor (botun kutu davranışı); öbür botlar bitiriyor. Tek yana basan hiçbir bölümü geçemiyor.

**Kurtarma kancası** (düşünen botlar, 2822 koşu): bugün 29 bölümde 293, kanca 2'de 29 bölümde 251 kez. En çok 117 (39), 34 (21), 119 (18), 76 (18), 42 (11). Neredeyse hepsi akış botunda.

**Yukarıda aday yok, aşağıda halka var, kurtarma da yok:** 0,2 sn'den uzun hâli düşünen botlarda koşu başına 0,88 (süzülüşsüz 0,15); ölüm anında bu durumda yalnız 7 düşüş. 1–80'de yoğunlaştığı bölümler 42, 34, 52, 47, 57; 42'dekilerin hepsi makarada takılan akış botundan. Düşünmeden basanlarda ölüm anında 695 düşüş bu durumda.

**Sallanırken taraf değiştirme** (yavaş bot asılıyken, 0,2 sn arayla iki an): halka Çıra'nın öbür yanına geçti %1,3; bir yanın adayıyken yalnız öbür yanın adayı oldu %0; aynı yana basınca gelen hedef değişti %1,4.

## Kilitteyken kalkan hızlı dokunuş: ölçüldü, yapılmadı (Görev 100-C, 27/12)
Boşa atış kilidi bitmeden kalkan dokunuş silinir. Bunu en çok 120 ms saklayıp kilit bitince basılan yana atan bir deneme anahtarı düşünüldü, yazılmadı (Fable kararı). Ölçüm: 200 koşu (5 yapay oyuncu × 40; Hikâye 1–76'dan 28, Sonsuz'dan 12 kuyu, en çok 90 sn), her kural için ayrı. Yüzde: kilidi 120 ms içinde bitecek olan, yani saklamanın kurtaracağı dokunuşların bütün dokunuşlara oranı.

| Yapay oyuncu | Bugünkü kural | Kanca 2 |
|---|---|---|
| Bakarak oynayan | %0 | %0 |
| Bakarak oynayan, ara sıra yanlış yana basıp hemen düzelten | %0,2 | %1,0 |
| Rastgele basan | %0,8 | %1,5 |
| Uzun tutup sırayla basan | %0 | %0 |
| Ezbere hızlı sağ-sol basan | %18,7 | %22,9 |

Kazanç neredeyse yalnız ezbere basana gidiyor ve kilidin amacını (yanlış tarafa basmak bedava olmasın) zayıflatıyor. **Sınır:** yapay oyuncu, telefon kaydı değil. Telefon denemesinde "bastım ama atmadı" denirse yeniden açılır; o zaman gerçek dokunuş kaydıyla ölçülmeli.

## Metinler (v0.99.106, `js/dil.js` → `K2M`)
Yalnız deneme açıkken; Türkçe ve İngilizce. Karşılığı olmayan dilde yeni Türkçe metin çıkar. Kapalıyken eski metinler.

| Eski | Yeni |
|---|---|
| Halka hangi yandaysa ekranın o yanına bas. Basılı tut: ipe sarıl. Bırak: savrul. | Yukarıdaki halka hangi yandaysa ekranın o yanına bas. Basılı tut: ipe sarıl. Bırak: savrul. |
| Halka hangi yandaysa ekranın o yanına bas. | Yukarıdaki halka hangi yandaysa ekranın o yanına bas. |
| Havadayken ateşböceği hangi yandaysa o yana bas. | Havadayken bas: kanca o yanda kenara en yakın halkaya gider. |
| Panel hangi yandaysa o yana bas. | Yukarıdaki panel hangi yandaysa o yana bas. |
| Panel hangi yandaysa o yana bas; sarkacı bekle. | Yukarıdaki panel hangi yandaysa o yana bas; sarkacı bekle. |
| Sarkaç halka zincirde sallanır. Hangi taraftaysa o yana bas; yakına gelince tutun. | Sarkaç halka zincirde sallanır. Bir yanda kenara en yakın halka o olunca o yana bas. |
| Sarkaç halka sallanır: hangi taraftaysa o yana bas. | Sarkaç halka sallanır: kenara en yakın o olunca o yana bas. |
| Sallanır: hangi yandaysa o yana bas. | Sallanır: kenara en yakın o olunca o yana bas. |
| Parlayan halkada ateşböceği var. Yol öbür yanda da sürer: ateşböceği için onun yanına bas. | Parlayan halkada ateşböceği var. Kanca kenara en yakın halkaya gider: parlayan halka kenardayken o yana bas. |
| Parlayan halka yanda: o yana bas, ateşböceği senin. | Parlayan halka kenardayken o yana bas: ateşböceği senin. |
| Madende yanlış tarafa basarsan ip bırakılır. Önce işarete bak. | Madende boş yana basarsan ip bırakılır. Önce halkalara bak. |
| Yanlış tarafa basarsan ip bırakılır. Önce işarete bak. | Boş yana basarsan ip bırakılır. Önce halkalara bak. |
| Su artık seni izliyor: tutunduğun en yüksek yerin 22 m altında bekler, yalnız düşersen yakalar. Yanlış tarafa basarsan ip bırakılır; önce işarete bak. | Su artık seni izliyor: tutunduğun en yüksek yerin 22 m altında bekler, yalnız düşersen yakalar. Boş yana basarsan ip bırakılır; önce halkalara bak. |
| Rüzgâr, hız, sarkaç ve kor. Önce işarete bak. | Rüzgâr, hız, sarkaç ve kor. Önce halkalara bak. |
| Rüzgâr, hız, sarkaç, kor ve makara. Önce işarete bak. | Rüzgâr, hız, sarkaç, kor ve makara. Önce halkalara bak. |
| Sarkaç ve rüzgâr şeridi: önce işarete bak, sonra dokun. | Sarkaç ve rüzgâr şeridi: önce halkalara bak, sonra dokun. |
| Sarkaç, rüzgâr şeridi ve makara: önce işarete bak, sonra dokun. | Sarkaç, rüzgâr şeridi ve makara: önce halkalara bak, sonra dokun. |
| Fırtına: su 15 m altında izliyor. Sakin kal, işarete bak, sonra dokun. | Fırtına: su 15 m altında izliyor. Sakin kal, halkalara bak, sonra dokun. |
| Havadayken halkanın olduğu yana bas. Boş yana basınca kanca döner, düşersin. | Havadayken yukarıdaki halkanın olduğu yana bas. Boş yana basınca kanca döner, düşersin. |
| Havadayken yukarıdaki halkanın yanına bas. Aşağıdaki halka seni suya çeker. | Bırakınca fazla düşmeden yukarıdaki halkanın yanına bas. Aşağıda tutunursan suya yaklaşırsın. |
| Çıra'dan kancanın gideceği halkaya ince bir çizgi; aşağıdaki halkaya giden çizgi kesikli | İlk 6 bölümde Çıra'dan kancanın gideceği halkaya ince bir çizgi |
| ekranın sol yarısına dokun, kanca turkuaz işaretli hedefe; sağ yarısına dokun, sarı işaretli hedefe atılır. O tarafta hedef yoksa (soluk ×) kanca boşa gider, ipin bırakılmaz. | ekranın sol yarısına dokun, kanca sol yukarıya; sağ yarısına dokun, sağ yukarıya atılır. O yanda birden fazla halka varsa kenara en yakın olana gider. O yanda yukarıda halka yoksa kanca boşa gider, akış biter. Aşağıya atılmaz. |
| ipten kopar, savrulursun. | ipten kopar, savrulursun; düşerken süzülürsün. |

## Açık noktalar
- Sırayla sol-sağ basan hâlâ eskisi kadar ilerliyor. Boşa atışa ek ceza şimdilik yok (Fable, 20/12).
- Ateşböceği ve madalyalar (3★) hız 2 ile birlikte ölçüldü, 5. bölümün metni yerinde (v0.99.109, `docs/uyarlama.md`). Yalnız kanca 2 ile ayrıca ölçülmedi.
- Kurtarma kancası yana bakmıyor ve 0,08 sn beklemeden önce geliyor (bugünkü koşul).
- `tools/nisan.js` eski kuralı denetler; kanca 2 için `tools/kanca2-test.js`.
