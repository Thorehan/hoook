# Sarnıç · yayın öncesi taslak

**Onaylandı (Törehan 07/12) ve v0.99.54'te gizli sürümde (`?sarnic=1`):** §1 metinleri (EN'de kesme işaretsiz öneri sürümleri; Çıra'nın oyundaki İngilizce adı "Ember" olduğu için final "The light in the pool belonged to Ember."), §2 eşyaları ve fiyatları (pelerin "Bölge ödülü" etiketiyle). Su damlası sezon şeridine aday (`serit: true`); şerit gelene dek Market'te satılır. Ekonomi ölçümü (`SARNIC=1 node tools/ekonomi-olcum.js`): ortalama gün ~153 (değişmedi), Dolap 84 → 91 gün, satılık katalog 13.630 → 14.670. Modlarda makara sıklığı seçenek 1 (Fable 07/12). 30 Saniye kazanma kuralı ayrı: `docs/otuz-puan.md`.

Fable görevi 06/12/2026. Bu belge **yalnız taslak**: metinler ve eşyalar Törehan onaylamadan oyuna eklenmez. Sarnıç yayında gizli kalır (`?sarnic=1`); herkese açmak Törehan'ın onayından sonra. Kaynak: `docs/sarnic-plan.md` §3 (hikâye), §5 (ekonomi), §6 (modlar).

## 1 · Hikâye metinleri

Kurallar (`docs/hikaye.md`): kısa cümle, kartta en çok iki cümle, ölüm yok (su "söndürmeye çalışır", Çıra "ıslanır"), bekçi adsız, oyun kuralı hikâyeyle anlatılmaz. İngilizcede kesme işareti yok (`js/dil/en.js` kuralı).

### Açılış kartı (167'ye ilk giriş)

Bugün oyunda (v0.99.48'den beri, bölge hikâyesi) yazan metin aynen kalır, yalnız ikinci cümle kesinleşir:

| | TR | EN |
|---|---|---|
| Kart | Kuyunun suyu eski sarnıçtan gelir. Bekçinin makaraları hâlâ dönüyor. | The well water comes from the old cistern. The keepers pulleys still turn. |

Not: EN'de "keeper's" kesme işareti istediği için "The old pulleys of the keeper still turn." de olabilir; öneri bu ikincisi: **The well water comes from the old cistern. The old pulleys of the keeper still turn.**

### Bölme kartları (bölmeye ilk girişte, oyunu durdurmayan kısa kart; I'de kart yok)

| Bölme | TR | EN |
|---|---|---|
| II · Taş Kemerler (177) | Kemerlerin altında eski kovalar asılı. | Old buckets hang under the arches. |
| III · Su Kanalları (187) | Kanallar suyu kuyuya taşır. Su burada daha yakın. | The channels carry water to the well. Here the water is closer. |
| IV · Büyük Havuz (197) | Havuzun dibinde bir ışık var. | There is a light at the bottom of the pool. |

### Final (206 ilk kez geçilince, ~7 sn sözsüz sahneden sonra)

| | TR | EN |
|---|---|---|
| Başlık | Sarnıç berraklaştı | The cistern is clear |
| Metin | Havuzdaki ışık Çıra'nınmış. Kova bu gece dolu döndü. | The light in the pool was Ciras own. Tonight the bucket came back full. |

EN kesme işareti için öneri: **The light in the pool belonged to Cira. Tonight the bucket came back full.**

Sahne (plan §3): havuzun dibindeki ışık yükselir, ateşböceklerine dönüşür, kanallardan kuyuya akar; yukarıda kova dolu çıkar. Dokununca geçer; başlık ve metin "Çıra'nın yolu"nda kalır.

### Bekçinin notları (3 not; her biri bölümün en üstteki ateşböceği halkasında, `notlar.js` biçimi)

| Bölüm | TR | EN |
|---|---|---|
| 174 Yan Yol | Bu makaraları babamla kurmuştuk. Kovalar sabaha dek inip çıkardı. | My father and I built these pulleys. The buckets went up and down until morning. |
| 189 Akıntı ve Makara | Sarnıç hiç kurumadı. Kuraklıkta bile köy buradan su içti. | The cistern never ran dry. Even in drought the village drank from here. |
| 202 Kemer Kulesi | Kova bir gece boş döndü. O gece aşağıda bir ışık gördüm. | One night the bucket came back empty. That night I saw a light down below. |

Notların sırası hikâyeyi taşır: makaralar (geçmiş), sarnıç (köyün suyu), boş kova ve ışık (finale bağlanır). Üç bölümde de en üstteki ateşböceği halkası var (tarifli bölümler, v0.99.52).

## 2 · Market eşyaları ve bölge sonu ödülü

Kurallar (plan §5, `js/ekonomi.js`): 4 Sarnıç eşyası (1 sıradan, 2 nadir, 1 destansı), biri sezon şeridine; bölge sonu ödülü 1 eşya, satılmaz, kutudan çıkmaz. Nadirlik fiyattan çıkar: ≤150 sıradan, ≤420 nadir, ≤950 destansı. Yeni çizim kodu gerekmez: hepsi bugünkü biçimlerin (ip, renk, iz, alev, pelerin) yeni renkleri. Renk ailesi Sarnıç turkuazı (`#2fb3a6`) ve yosun yeşili.

| id (öneri) | Ad TR / EN | Yuva | Renk | Nadirlik | Fiyat | Nerede |
|---|---|---|---|---|---|---|
| `ip-yosun` | Yosun ip / Moss Rope | İp | `#4fae8c` | Sıradan | 80 | Market |
| `iz-damla` | Su damlası / Water Drop | Uçuş izi | `#7fe0d4` | Nadir | 180 | Sezon şeridi |
| `govde-sarnic` | Sarnıç / Cistern | Renk | `#2fb3a6` · `#17665f` | Nadir | 260 | Market |
| `alev-turkuaz` | Turkuaz alev / Teal Flame | Alev | `#2fd3c0` · `#d8fff8` | Destansı | 520 | Market (haftanın ürünü olabilir) |
| `atki-sarnic` | Sarnıç pelerini / Cistern Cape | Sırt (pelerin) | `#2a8f86` | Bölge ödülü | — | 206 ilk kez geçilince (`bolgeOdul: 'sarnic1'`) |

Önizleme görüntüleri: `docs/sarnic/ekran/esya-*.jpg` (Dolap önizlemesinden, eşyalar sayfaya yalnız görüntü için geçici eklendi; oyunda yok).

### Fiyatların gerekçesi (`tools/ekonomi-olcum.js`, v0.99.52 tabanı)

- Ortalama oyuncunun tipik günü **~153 ateşböceği** (yeni oyuncu ~139, avcı ~167, akışla ~248); Dolap 84 günde biter.
- Fiyatlar aynı yuvadaki eşdeğerlerle aynı basamakta: Yosun ip 80 (Altın ip 60, Ateş ip 90), Su damlası 180 (Buz iz 150, Gökkuşağı iz 250), Sarnıç rengi 260 (Nar 220, Buz 300), Turkuaz alev 520 (Mor alev 360, Ak alev 600).
- Ortalama oyuncu için: Yosun ip ~0,5 gün, Su damlası ~1,2 gün, Sarnıç rengi ~1,7 gün, Turkuaz alev ~3,4 gün. Dördü birlikte 1040 ateşböceği ≈ 6,8 gün; Dolap süresi 84 → ~91 gün (+7).
- Sarnıç'ın kendi geliri: 40 bölümde 76 ateşböceği halkası (bölüm başına 1–3, yalnız ilk kez) + madalyalar. Sarnıç'ı bitiren oyuncu dört eşyanın yaklaşık %7'sini bölümlerden kazanır; eşyalar Sarnıç'ı "satın alma sebebi" değil, süs olarak kalır.
- `ekonomi-olcum.js` bugün Kuyu bölümleriyle ölçer; Sarnıç bölümleri ve dört eşya oyuna eklenince ölçüm yeniden çalıştırılır (günlük 10 dk bölüm payı sabit olduğundan ortalama günün belirgin değişmesi beklenmez, ölçülerek doğrulanır).

Önizlemelerde Sarnıç pelerini "SIRADAN · SIRT" görünüyor: fiyatsız eşyada nadirlik bugün fiyattan çıktığı için. Oyuna eklenirken bölge ödülü etiketi ("BÖLGE ÖDÜLÜ") ayrıca gösterilmeli.

## 3 · Modlar (ölçüm, v0.99.53)

Makara modlara kodla girdi, ama **bayrak arkasında ve kapalı**: yalnız `?sarnic=1` ile açılır (`game.js` → `SARNIC_YAYIN`). Bayrak kapalıyken Günlük, Haftalık ve Kapışma parkurları bugünküyle birebir (regresyon taban3 ile aynı).

Nasıl girer:
- **Günlük Kuyu:** `MAKARA_GUNLUK = '2026-12-07'` gününden itibaren (bayrak açıksa). Eski günlerin tohumları birebir kalır. Haftalık'a girmez.
- **Kapışma Yarış ve 30 Saniye:** oyuncu 176'yı (Sarnıç I. bölme) geçtiyse (`kapisma.js` → `MAKARA = { acik, bolum: 176 }`). Sudan Kaç'a girmez.
- **30 Saniye:** makara itişi ile alev itişi toplanmaz, büyüğü alınır (`def.itisTek`).
- **Üretici (`gen.js` → `sonsuzMakara`):** yeni halka eklemez ve rastgele sayı çekmez. 10 düğümde bir sade bir ana halkayı (yoksa yakındaki hız halkasını) makaraya çevirmeyi dener. Bunun için halkanın üstünde 360–520 birim boş dik ray alanı ve ray tepesinden menzilde bir halka gerekir.
- **Bot:** makarada doğru anı bekleme olasılığı Acemi %25, Orta %50, İyi %70, Usta %85, Efsane %95. Kaçıran bot tepede asılı kalır.
- **Tanıtım:** makaralı ilk Günlük ya da Kapışma koşusunda makara tanıtım kartı çıkar (`save.seen.makara`).

### Günlük Kuyu (`node tools/makara-mod-olcum.js 24`, 24 tohum, 500 m)

Makara koşu başına 1,3 tane. Yol ve halka sayısı 24 tohumun 24'ünde aynı.

| Model | Makarasız: vardı / yandı / süre | Makaralı: vardı / yandı / süre | Fark |
|---|---|---|---|
| Hatasız, geç bırakan | 24 / 0 / 37,7 sn | 24 / 0 / 37,7 sn | 0 |
| Hatasız, doğru anda bırakan | 24 / 0 / 37,7 sn | 24 / 0 / 37,0 sn | **−0,8 sn** |
| Erken bırakan | 24 / 0 / 37,7 sn | 24 / 0 / 37,7 sn | 0 |
| Temkinli, %5 hata | 23 / 1 / 38,5 sn | 22 / 2 / 38,3 sn | 0 |
| Temkinli, %10 hata | 23 / 1 / 40,0 sn | 23 / 1 / 39,3 sn | 0 |
| Akış, %5 hata, doğru an | 23 / 1 / 12,7 sn | 24 / 0 / 13,2 sn | 0 |
| Akış, %5 hata, geç | 23 / 1 / 12,7 sn | 23 / 1 / 13,0 sn | 0 |
| Akış, %10 hata, doğru an | 19 / 5 / 13,3 sn | 18 / 6 / 13,3 sn | 0 |
| Spam | 21 / 3 / 19,5 sn | 21 / 3 / 19,4 sn | 0 |
| Yalnız sağ / yalnız sol | 0 / 24 (88 / 104 m) | 0 / 24 (88 / 104 m) | — |

- Hatasız oyuncu makarayla da yanmıyor. Bu `tools/hata.js` kuralı.
- Doğru an ödüllü ama küçük: 500 m'de 0,8 sn. Hiçbir modelin süresi kötüleşmiyor.
- Tek taraf makarayla güçlenmiyor: aynı yükseklik, 0 varış.
- Bilgi olarak eski tampon kipi (`tamponEski`): yalnız sağa basan 24 tohumun 1'inde (tohum 13) makarayla bitişe varıyor. Bu kip makaralı günde hiç oluşmaz, çünkü `MAKARA_GUNLUK` `TAMPON_GUNLUK` gününden önce değil.
- Hatalı oyuncularda yanmaların bir kısmı makaradan sonraki 4 sn içinde (akış %5 geç 1, akış %10 2, spam 1). Toplam yanma iki modelde birer artıyor (temkinli %5: 1 → 2, akış %10: 5 → 6), birinde azalıyor (akış %5 doğru an: 1 → 0); tek tohum farkları, gürültü düzeyinde.

### Kapışma (`MAKARA=1 node tools/kapisma-olcum.js 12 yaris|otuz`, 12 maç)

| | Yarış: makarasız | Yarış: makaralı | 30 Saniye: makarasız | 30 Saniye: makaralı |
|---|---|---|---|---|
| Eşit güç (Acemi…Efsane) | 6-6, 5-7, 5-7, 7-5, 5-7 | 5-7, 4-8, 4-8, 6-6, 7-5 | 6-6, 9-3, 3-9, 8-4, 7-5 | 4-8, 6-6, 7-5, 4-8, 8-4 |
| Üst kademe alttakini | 11-1, 12-0, 12-0, 9-3 | 11-1, 12-0, 12-0, 10-2 | 6-6, 12-0, 10-2, 11-1 | 5-7, 12-0, 10-2, 11-1 |
| Spam – İyi | 1-11 | 0-12 | 2-10 | 1-11 |
| Tek taraf – Acemi / Orta / İyi | 0 / 0 / 0 | 0 / 0 / 0 | **6 / 7 / 1** | **7 / 7 / 1** |
| Süre (Orta = Orta) | 35,4 sn | 35,2 sn | — | — |
| En yüksek hız (Efsane) | — | — | 2773 | 2780 |

- **Yarış:** makara dengeyi bozmuyor. Kabul ölçütleri tamam: tek taraf 0, spam akışa açık farkla kaybediyor, eşit güç dengeli.
- **30 Saniye:** "tek taraf kazanıyor" sorunu makaradan önce de var (taban3'te de aynı); makara onu belirgin değiştirmiyor (Acemi 6 → 7, Orta 7 → 7). Ayrıca "Orta, Acemi'yi" 30 Saniye'de yenemiyor (6-6, makarayla 5-7).
  - Sebep: hız karşılaştırmasında tek tarafın en yüksek hızı (1544–1559) Acemi'ninkine (1708–1720) yakın; tek taraf 126–140 m'de kalsa da kimi maçta hızla kazanıyor.
  - Öneri (sayılar makaralı ölçümden): hız beraberlik eşiği `AYAR.otuz.esik`.
    - 0 → 300: tek taraf Acemi'ye 7 → 4, Orta'ya 7 → 3; Orta, Acemi'yi 10-2 yeniyor.
    - 400: 3 / 2.
  - "Yüksekliği rakibin %60'ından azsa hızla kazanamaz" kuralı (geçici denendi, kodda yok): 3 / 2.
  - Kalan galibiyetler, Acemi'nin de alçakta kaldığı maçlar. Sıfıra indirmek, 30 Saniye'nin kazanma kuralını değiştirmeyi gerektirir (ör. hız + yükseklik puanı). Bu Sarnıç'tan ayrı bir karar; bu sürümde kod değişmedi.

### Bilinen eksik: makara sıklığı

Plan §6 "yaklaşık her 10 halkada bir" diyordu. Ölçülen: 500 m'de 1,3 makara, yaklaşık 38 düğümde bir. Sebep, üreticinin yeni halka eklememesi (rastgele sayı sırası ve eski tohumlar korunsun diye). Ray alanı yalnız ana yolun boş yerlerinde bulunuyor.

Seçenekler:
1. Böyle kalsın: makara Günlük'te nadir bir an olur, denge etkisi ölçülemeyecek kadar küçük.
2. Yeni günden itibaren makara için ayrı tohumlu bir yan halka eklensin (Sarnıç tarifleri gibi `rngNo` tarzı ayrı akış): sıklık ~10 düğüme iner, ama denge yeniden ölçülmeli.

Öneri 1: modlarda makara "Sarnıç'tan bir hatıra" olarak kalsın, yoğunluk Sarnıç'ta.
