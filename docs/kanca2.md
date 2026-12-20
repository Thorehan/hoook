# Kanca 2 denemesi (Görev 34, v0.99.105)

Törehan'ın 15/12 nişan kararının ilk adımı: yeni kanca seçimi ve yumuşak düşüş. Yalnız gizli denemede; kapalıyken oyun bugünkü gibi.

## Açma, kapama, kayıt
- `?kanca=2` açar (bu cihazda kalır, `localStorage hoook.kanca`), `?kanca=0` kapatır. Node'da `KANCA=2`. Worker'da kapalı.
- `?suzul=N` / `SUZUL=N` düşüş sınırı (60–2000 birim/sn, 0 kapatır; sekme boyunca). Geçersiz değer yok sayılır (420).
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
| `K2_SUZUL_V` | 420 |

**Süzülüş** (`k2Suzul`): ipsiz düşüşte yerçekimi `1 − (hız/sınır)²` ile azalır; sınırdan hızlıysa yumuşakça frenler. Yükseliş, yatay hız, ip ve yay süzülmesi aynı.

**Çizgi:** yalnız Hikâye 1–6. Halka işaretleri her yerde duruyor ve yeni kuralı gösteriyor.

## Ölçüm (`node tools/kanca2-olcum.js`, bölüm 1–166, aynı tohumlar)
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

## Yeni kuralla çelişen ya da eksik kalan metinler (değiştirilmedi)
- "Halka hangi yandaysa ekranın o yanına bas." (1. bölüm ipucu, duvar yazısı; pilot 1): aynı yanda birden fazla halka olunca kenardakine gider.
- "Havadayken ateşböceği hangi yandaysa o yana bas." (5. bölüm) ve pilot 2 "Parlayan halka yanda: o yana bas": ateşböceği halkası kenardaki değilse tutmaz.
- "Panel / sarkaç hangi yandaysa o yana bas.": o yanda daha kenarda halka varsa eksik.
- Ayarlar → Nişan çizgisi: "aşağıdaki halkaya giden çizgi kesikli" (aşağı atış yok, çizgi yalnız ilk 6 bölümde).

## Açık noktalar
- Rastgele basma hedefi: süzülüş sınırı, boşa atış cezası ya da ikisi (ör. 600'de rastgele basan Sonsuz'da 275 m).
- Halka işaretleri ve boş yandaki × duruyor; çizgi gibi onlar da azalsın mı?
- Kenar kuralında ateşböceği ve madalyalar (3★) ölçülmedi; yalnız bitirme ölçüldü.
- Kurtarma kancası yana bakmıyor ve 0,08 sn beklemeden önce geliyor (bugünkü koşul).
- `tools/nisan.js` eski kuralı denetler; kanca 2 için `tools/kanca2-test.js`.
