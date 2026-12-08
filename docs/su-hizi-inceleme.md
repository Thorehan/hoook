# Sudan Kaç · su hızı incelemesi (Görev 11, 08/12/2026)

> **Durum:** §1–7 inceleme (v0.99.68, kod değişmedi). §8 deneme (v0.99.69): `?su=a` ve `?su=a2` yalnız bot maçlarında; parametresiz oyun aynı. Ölçüm aracı `tools/su-olcum.js` (yeni) seçenekleri yalnız kendi sürecinde dener, `AYAR`'a dokunmaz.
> Birimler: 20 birim = 1 m, `DT` = 1/120 sn. "Ara" = suyun oyuncunun altındaki uzaklığı (m). 390×844 ekranda dünya genişliği 360 birim (18 m), görünen yükseklik ~39 m; oyuncunun altında kabaca 15–25 m görünür. Raporda **"ekranda" = ara ≤ 30 m** (cömert sınır).

## 1 · Bugünkü su kuralı

**Kısaca:** iki oyuncu aynı suyu görür; su yalnız maç saatine bağlıdır. İlk 1 sn durur. Sonra kademenin ilk hızıyla başlar ve her `suIki` saniyede hızı ikiye katlanır (tavan 150 m/sn). Oyuncu suya değince (`p.y + R·0,5 > water`) "söner". Su, oyuncunun nerede olduğuna hiç bakmaz: ne yaklaşınca yavaşlar ne de uzaklaşınca hızlanır.

| Ne | Değer | Kaynak |
|---|---|---|
| Hız formülü | `hız(t) = 0` (t ≤ 1 sn), sonra `min(suTavan, suHiz0 · 2^((t − 1) / suIki))` | `js/kapisma.js:84-85` |
| Su adımı | `suD += hız · DT; water = su0 − suD` (iki tarafa aynı) | `js/kapisma.js:86`, `:71-72` |
| Bekleme | `WATER_GRACE` 1,0 sn | `js/engine.js:70` |
| Sönme | `p.y + CFG.R * 0.5 > s.water` | `js/engine.js:929` |
| Varsayılan | `suBas 60, suHiz0 120, suIki 16, suTavan 3000` (3 m aşağıda, 6 m/sn, 16 sn'de iki kat) | `js/kapisma.js:23` |
| Kademe takvimi | `[suBas, suHiz0, suIki]`: Acemi `[60,90,16]`, Orta `[60,120,16]`, İyi `[100,280,20]`, Usta `[100,600,40]`, Efsane `[100,720,60]` | `js/kapisma.js:24` |
| Takvim seçimi | `o.suKademe` ya da bot kademesi (`o.rakip.guc`); ikisi de yoksa varsayılan | `js/kapisma.js:26-29`, `:205-207` |

**Hangi maçta hangi takvim:**

| Maç | Takvim | Kaynak |
|---|---|---|
| Sıradan (bot) | Bot gücü. Yeni oyuncuda 0 (Acemi); her galibiyet +1, yenilgi −1 (0–4) | `js/game.js:3034`, `:3478` |
| Ranked (bot) | `RNK.botSec(rk.guc)` | `js/game.js:3065`, `js/rank.js:86` |
| Canlı ve arkadaş odası | `AgKaynagi` gücü taşımaz → **varsayılan = Orta takvimi** (60/120/16) | `js/game.js:3073`, `js/kapisma-ag.js:156` |

Not: `js/kapisma.js:19` yorumu "canlıda iki oyuncudan ZAYIF olanın gizli güç kademesi" diyor; bu kodda yok (`suKademe` hiçbir yerde verilmiyor). Canlı her zaman Orta suyuyla oynanır.

**Sunucu (Worker):** su kuralını bilmez. Yalnız `sonduT ≤ T` ve modun `su` olduğunu denetler (`js/kapisma-ag.js:126`, `sunucu/src/oda-cekirdek.js:177`). Kural değişikliği Worker'da hesap gerektirmez; ama iki istemci aynı kuralı oynamalı (§5 riskler).

## 2 · Zaman çizelgesi (t = 0…60 sn)

Su hızı (m/sn) ve su yüksekliği (m, başlangıca göre). "Tırmanış" o kademenin botunun tipik hızı (ölçümden: 20. sn'deki medyan yükseklik / 20).

| Takvim | 2 sn | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 50 | 60 | Tırmanış | İlk hız / tırmanış |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Acemi m/sn | 4,7 | 5,4 | 6,6 | 8,3 | 10,2 | 12,7 | 15,8 | 19,6 | 24,4 | 37,6 | 58,0 | ~12 | **%39** |
| Acemi su m | 1,6 | 16,6 | 46,5 | 83,6 | 129,6 | 186,9 | 257,9 | 346,1 | 455,7 | 760,7 | 1231 | | |
| Orta m/sn | 6,3 | 7,1 | 8,9 | 11,0 | 13,7 | 17,0 | 21,1 | 26,2 | 32,5 | 50,1 | 77,3 | ~13,5 | **%46** |
| Orta su m | 3,1 | 23,2 | 63,0 | 112,4 | 173,9 | 250,1 | 344,9 | 462,5 | 608,6 | 1015 | 1643 | | |
| İyi m/sn | 14,5 | 16,1 | 19,1 | 22,7 | 27,0 | 32,2 | 38,2 | 45,5 | 54,1 | 76,5 | 108,2 | ~33 | %44 |
| İyi su m | 9,1 | 54,9 | 142,7 | 247,1 | 371,3 | 518,9 | 694,5 | 903,2 | 1152 | 1798 | 2712 | | |
| Usta m/sn | 30,5 | 32,2 | 35,1 | 38,2 | 41,7 | 45,5 | 49,6 | 54,1 | 59,0 | 70,1 | 83,4 | ~42 | %73 |
| Usta su m | 25,0 | 119,0 | 286,9 | 470,0 | 669,7 | 887,5 | 1125 | 1384 | 1666 | 2310 | 3076 | | |
| Efsane m/sn | 36,4 | 37,7 | 39,9 | 42,3 | 44,8 | 47,5 | 50,3 | 53,3 | 56,5 | 63,4 | 71,2 | ~45 | %81 |
| Efsane su m | 30,9 | 142,1 | 336,1 | 541,7 | 759,5 | 990,3 | 1235 | 1494 | 1768 | 2367 | 3039 | | |

**Tek başına koşu (40 tohum, havuz parkurları, kendi kademesinin botu):**

| Takvim / bot | Yanma sn (medyan) | Ara 5 / 10 / 20 / 30 / 40 sn (m) | En büyük ara | İlk kez ara ≤ 5 m |
|---|---|---|---|---|
| Acemi | 43,2 | 36 / 71 / 111 / 110 / 44 | 126 m @ 24 sn | 42,9 sn |
| Acemi hatasız | 45,7 | 39 / 74 / 127 / 135 / 79 | 147 m @ 26 sn | 45,7 sn |
| Orta | 36,2 | 46 / 74 / 96 / 62 / yandı | 105 m @ 21 sn | 36,0 sn |
| Orta hatasız | 37,4 | 48 / 77 / 103 / 79 / yandı | 110 m @ 22 sn | 37,4 sn |
| İyi | 44,9 | 120 / 194 / 289 / 272 / 148 | 313 m @ 23 sn | 44,9 sn |
| Usta | 42,1 | 88 / 135 / 175 / 152 / 34 | 190 m @ 22 sn | 42,0 sn |
| Efsane | 44,7 | 68 / 100 / 137 / 127 / 55 | 146 m @ 23 sn | 44,7 sn |

Kademe ile takvim uyuşmazsa: Orta takviminde (canlının takvimi) İyi botu 65,7 sn, Usta 74,5 sn, Efsane 76,5 sn yaşar; en büyük ara 700–1280 m. Acemi takviminde Usta 83 sn yaşar (ara 1400 m). Tersine İyi takviminde Acemi 4,2 sn, Orta 6,6 sn yaşar.

Grafikler (`docs/su-hizi/`):

- `zaman-k0.svg` … `zaman-k4.svg`: her takvimde su çizgisi ve beş botun medyan yüksekliği (bugün).
- `ara-bugun.svg`: her kademenin kendi takviminde ara (m); mavi bant 0–30 m = ekranda. Aynı grafik seçeneklerle: `ara-a.svg`, `ara-r.svg`, `ara-b.svg` (ortak lastik, öndeki oyuncu), `ara-b2.svg`.

![Ara, bugün](su-hizi/ara-bugun.svg)

![Orta takvimi, bugün](su-hizi/zaman-k1.svg)

## 3 · Maç sonuçları (eşit kademe, bot–bot, 40 maç / kademe)

| Kademe | Süre medyan [%10 · %25 · %75 · %90] | Suyla biten | 3–10 / 3–20 / 3–30 sn tehdit (ara ≤ 5 m) | 3–10 / 3–20 / 3–30 sn ekranda (ara ≤ 30 m) | 8 sn'den kısa | Boş atıştan sonra 6 sn içinde yanma |
|---|---|---|---|---|---|---|
| Acemi | 40,9 [37,2 · 39,2 · 43,4 · 44,8] | %100 | 0 / 0 / 0 | %10 / %3 / %2 | %3 | %12 (82 atış) |
| Orta | 35,1 [33,4 · 34,2 · 37,3 · 38,4] | %100 | 0 / 0 / 0 | %12 / %4 / %3 | 0 | %0 (24) |
| İyi | 42,9 [38,2 · 40,8 · 44,7 · 46,6] | %100 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | %16 (88) |
| Usta | 41,1 [38,2 · 39,8 · 42,4 · 43,1] | %100 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | %18 (45) |
| Efsane | 43,7 [40,2 · 42,2 · 45,0 · 45,7] | %100 | 0 / 0 / 0 | %1 / %1 / %1 | 0 | %32 (19) |

- **Hatasız oyuncu da yakalanır:** hatasız Acemi 45,7 sn, hatasız Orta 37,4 sn. Su üstel olduğu için kaçış yok; maç her zaman 35–45 sn arasında suyla biter (180 sn sınırına hiç varılmıyor).
- **Hatadan toparlanma:** boş atıştan sonra 6 sn içinde yanma %0–18 (Efsane %32: boş atış az, çoğu maçın son saniyesinde). Yani ilk 30 sn'deki hata neredeyse hiç cezalanmaz; ceza yalnız son 5–10 sn'de gelir.
- **Yeni oyuncunun ilk Sıradan maçı** (bot ve su Acemi): Acemi oyuncu %53, Orta %93, İyi ve üstü %100 kazanır; süre ~41 sn.

## 4 · Teşhis

1. **Su başta yavaş:** ilk hız Acemi ve Orta'da oyuncunun tırmanışının %39–46'sı, İyi'de %44. Oyuncu her saniye 6–18 m açılıyor.
2. **Ara 20–25 sn boyunca büyür:** Orta 105 m, İyi 313 m (kendi takviminde). Ekranda ~15–25 m görünür; **su ilk 30 sn'nin %88–100'ünde ekranda değil**. Oyuncu suyu görmez, tehdit hissetmez. "Su yavaş" hissinin kaynağı bu.
3. **Sonra ani yakalama:** üstel hız 25. sn'den sonra tırmanışı geçer ve 100+ m'lik arayı 10–15 sn'de kapatır. Ara ≤ 5 m ilk kez sönmeden ~0,1–0,5 sn önce görülür. Oyuncu suyu çoğu zaman yalnız öldüğü an görür.
4. **Karar etkisiz:** yanmak hatadan değil saatten gelir. İlk 30 sn'deki hata cezasız, hatasız oyuncu da 37–46 sn'de yanar.
5. **Canlı her zaman Orta takvimi:** iki İyi/Usta oyuncu canlıda 65–75 sn oynar ve su 700–1100 m geride kalır. Bu, ölçülen en "yavaş" durum.
6. **Rastgelelik değil, biçim sorunu:** süre dağılımı dar (%10–%90 arası ~7 sn). Sorun hızın biçimi: önce çok yavaş, sonra katlanarak çok hızlı. Sayıları ayarlamak tek başına yetmiyor (§5, A ve R).

## 5 · Seçenekler

Hepsi `tools/su-olcum.js` ile ölçüldü (40 tohum / kademe). Ölçülen tüm seçenekler:

| Seçenek | Kural | Eşit kademe süre medyan (A / O / İ / U / E) | 3–20 sn ekranda (A / O / İ / U / E) | 8 sn'den kısa (en kötü kademe) | Hatasız Orta yanma | Canlıda deterministik |
|---|---|---|---|---|---|---|
| Bugün | §1 | 40,9 / 35,1 / 42,9 / 41,1 / 43,7 | %3 / %4 / 0 / 0 / %1 | %3 | 37,4 sn | evet |
| **A** takvim (sayılar) | `[[200,160,30],[200,175,30],[200,420,30],[200,540,30],[200,580,30]]`: 10 m aşağıdan, tırmanışın ~%65'i, 30 sn'de iki kat | 34,0 / 38,3 / 34,0 / 39,3 / 39,3 | %19 / %9 / %2 / 0 / 0 | %8 (Acemi) | 43,8 sn | evet |
| A′ (denendi) | %75 / 40 sn, 3–5 m aşağıdan | 29,0 / 34,8 / 26,5 / 34,7 / 32,9 | %42 / %27 / %5 / 0 / 0 | **%30 (Acemi), %20 (İyi)** | 42,3 sn | evet |
| R rampa (denendi) | tırmanışın %85'i, ilk 6 sn doğrusal artar, 45 sn'de iki kat, 10 m aşağıdan | 32,8 / 33,8 / 29,2 / 34,8 / 35,2 | %6 / %2 / %1 / 0 / 0 | 0 | 40,0 sn | evet |
| **B** ortak lastik bant | bugünkü takvim + su, **arkadaki** oyuncunun en çok 25 m altında | 29,1 / 26,0 / 14,1 / 26,8 / 30,5 | (aşağıda) | **%23 (İyi, AB)** | 26,1 sn | **hayır** |
| **B2** kendi lastik bandı | `[[200,120,30],[200,135,30],[200,330,30],[200,420,30],[200,450,30]]` (tırmanışın ~%50'si) + her oyuncunun **kendi** suyu, kendisinin en çok 30 m altında | 38,9 / 40,8 / **15,7** / 37,1 / 38,1 | ~%100* | %8 (İyi), diğerleri ≤ %3 | 42,5 sn | evet |
| B2 sert (denendi) | A takvimi (%65) + kendi lastik 30 m | 25,2 / 26,6 / 10,0 / 26,3 / 27,9 | ~%100* | **%38 (İyi)** | 30,6 sn | evet |
| **C** görsel his | kural aynı; suyun uzaklığını gösteren kenar göstergesi + ses | 40,9 / 35,1 / … (değişmez) | değişmez (gösterge her zaman) | %3 | 37,4 sn | evet |
| T1, T2 (denendi) | taban + üstel / en büyüğü(taban, üstel) | T1 6–8 sn (çok sert); T2 bugünle aynı | — | — | — | evet |

* B2'de su, oyuncunun 29,5–30,2 m altında tutulur (`tools/su-olcum.js` ile tek maç izlendi). Ölçümdeki "ekranda" eşiği 30,0 m olduğundan 30,1 m'lik örnekler sayılmadı; çıktıdaki %20–94 bu yüzden düşük. Su fiilen hep ekranın altındadır.

Ek ölçüm, B (ortak, 25 m) ve AB (A takvimi + ortak 30 m), "ekranda" 3–20 sn: AB Acemi %64, Orta %60, İyi %32, Usta %23, Efsane %11 (öndeki oyuncu bandın dışında kalır).

![Ara, A](su-hizi/ara-a.svg)

![Ara, B2](su-hizi/ara-b2.svg)

### A · Takvim sayıları (yalnız `AYAR.su.takvim`)

- **Ne değişir:** 5 satır sayı. Kod yok.
- **Kazanç:** kademeler arası süre eşitlenir (34–39 sn), en büyük ara Orta 105 → 82 m, İyi 313 → 189 m. Acemi takviminde su 3–20 sn'nin %19'unda ekranda.
- **Sınır:** ara yine 70–240 m'ye büyür; İyi ve üstünde su hâlâ görünmez. Biçim aynı (önce yavaş, sonra hızlı); yalnız ölçek değişir.
- **Acemi riski:** maçların %8'i 8 sn'den kısa (bugün %3). Daha sert sayılar (A′) acemiyi %30 erken yakıyor; kabul edilemez.

### B · Ortak lastik bant (ölçüldü, önerilmez)

- Su bugünkü gibi yükselir ama **arkadaki** oyuncunun 25 m'den fazla altında kalamaz.
- **Kazanç:** arkadaki oyuncu suyu hep görür; hata hemen cezalanır (boş atıştan sonra yanma %32–62).
- **Canlıda çalışmaz:** su rakibin konumuna bağlanır. İki istemci rakibi 150–300 ms gecikmeyle görür; iki ekranda su farklı olur ve sönme anı tartışmalı kalır. Bu ancak sunucu suyu hesaplarsa çözülür (Worker'a fizik yok, büyük iş). Ayrıca öndeki oyuncu suyu yine görmez; İyi kademesinde maçlar 14 sn'ye iner.

### B2 · Kendi lastik bandı

- Her oyuncunun **kendi suyu** var: takvim yumuşak (tırmanışın ~%50'si), ama su o oyuncunun en çok 30 m altında kalabilir. Öndeki oyuncu da kendi suyunu ekranda görür.
- **Deterministik:** su yalnız kendi konumuna ve saate bağlı. Her istemci kendi suyunu hesaplar, sunucu bugünkü gibi yalnız `sonduT`'yi alır. Rakibin suyu kendi istemcisinde aynı kuralla hesaplanır.
- **Değişen his:** "iki oyuncuya aynı su" kalkar. Kazanan yine "daha uzun yaşayan"; ama artık "daha yükseğe çıkan" değil. Soluk rakip ekranında rakibin suyu çizilmez (yalnız kendi suyun).
- **Ölçüm (takvim %50):** Acemi, Orta, Usta, Efsane maçları 37–41 sn (bugün 35–44). Hatasız Orta 42,5 sn yaşar. Boş atıştan sonra 6 sn içinde yanma %11–40 (bugün %0–32); hata artık cezalı.
- **İyi botu sorunu:** İyi kademesi 15,7 sn'de bitiyor (hatasız İyi de 21,9 sn). Bu bantta İyi botunun bir anlık kaybı (duraklama ya da düşüş; nedeni henüz incelenmedi) 30 m payı 2 sn içinde tüketiyor (İyi suyu 16,5 m/sn). Gerçek oyuncu da durup beklerse aynısı olur. Uygulamadan önce: bant kademeyle büyüsün (ör. 30 / 30 / 40 / 45 / 50 m) ya da su, oyuncu tutunup beklerken yavaşlasın; ölçüm yinelenir.
- **Daha sert takvim (%65) denendi:** maçlar 25–28 sn, İyi %38 erken biter; önerilmez.

### C · Görsel his (kural değişmez)

- Suyun ekranda olmadığı sürede ekranın altında **uzaklık göstergesi**: kenarda dalga çizgisi + metre (ör. "−84 m"), su yaklaştıkça kalınlaşan mavi kenar parıltısı ve yükselen ses. Bugünkü "tırmanırken büyük yazı yok" kuralına uyar (mini sayı ≤ 14 px, his).
- **Kazanç:** kural, Worker, protokol değişmez; yalnız `game.js` çizimi. Oyuncu suyun geldiğini 20–30 sn önceden hisseder.
- **Sınır:** asıl sorun (ilk 25 sn tehdit yok, hata cezasız) sürer. Tek başına "yavaş" hissini azaltır ama kararı önemli kılmaz.
- A ya da B2 ile birlikte de gerekli: B2'de bile öndeki oyuncu suyu ~25–30 m altta, ekranın kenarında görür.

### Riskler

| Risk | A | B | B2 | C |
|---|---|---|---|---|
| Acemi erken yanar | %8 maç 8 sn'den kısa; ilk Sıradan maçında Acemi oyuncu %55 kazanır (bugün %53) | %8; Acemi %53–63 | %3 maç 8 sn'den kısa; ilk Sıradan maçında Acemi oyuncu Acemi bota %40 kazanır (bugün %53; beraberlik arttı) | yok |
| Canlı / oda tutarlılığı | İki istemci aynı takvimi oynamalı: eski sürümle yeni sürüm aynı maçta farklı su görür. **Protokol kapısı gerekir** (makara ve 30 Saniye gibi: iki taraf p4 ise yeni takvim, değilse eski; `js/kapisma-ag.js:61-64`, `sunucu/src/oda-cekirdek.js:86`) | sunucu suyu hesaplamazsa çözülmez | A ile aynı protokol kapısı + sönme ölçütü aynı | yok |
| Worker | sürüm/protokol bayrağı (`basla.su`); hesap yok; Fable dağıtır | sunucuda fizik: büyük iş | A ile aynı | yok |
| Canlının takvimi | Canlı bugün Orta takvimi; "zayıf olanın kademesi" yorumu uygulanırsa (`suKademe`) gizli güç sunucudan gelmeli | — | aynı | — |
| Yarış / 30 Saniye | etkilenmez (yalnız `mod === 'su'`) | aynı | aynı | aynı |
| Ölçüm karşılaştırması | eski maç süreleri ile yenisi karışır; `ka_bitti` olayına takvim sürümü eklenmeli | aynı | aynı | yok |

## 6 · Öneri

**Önerim: B2 (kendi lastik bandı, yumuşak takvim) + C (uzaklık göstergesi).** Gerekçe:

1. Teşhis "su ilk 25 sn görünmüyor, hata cezasız". Bunu yalnız oyuncuya bağlı bir sınır çözer. Takvim sayıları (A, A′, R) suyu ya hâlâ 70–240 m geride bırakıyor ya da acemiyi 8 sn'de yakıyor.
2. B2 canlıda deterministik: her istemci kendi suyunu hesaplar, Worker'da hesap yok. Ortak lastik (B) ise sunucuda fizik ister.
3. C ucuz ve her durumda gerekli: bant 30 m'de su ekranın alt kenarında; gösterge yaklaşmayı his olarak verir.

**Adım önerisi:**

1. Önce yalnız bot maçlarında `?su=b2` ile telefonda deneme (protokol gerekmez).
2. İyi duraklaması için bandı kademeyle büyütüp (`tools/su-olcum.js`) yeniden ölç: hedef her kademede 8 sn'den kısa maç ≤ %5, süre 30–45 sn.
3. Beğenilirse canlı ve odaya protokol 4 ile geçiş (iki taraf p4 ise yeni kural, yoksa bugünkü).

**Açık sorular (Fable / Törehan):**

- "İki oyuncuya aynı su" Sudan Kaç'ın kimliği mi? B2 bunu "herkesin kendi suyu"na çevirir. Görsel olarak rakibin suyu çizilmez.
- Canlıda takvim: bugün hep Orta. B2 ile takvim önemini yitirir (bant belirler); yine de "zayıf olanın kademesi" uygulansın mı?
- Hedef maç süresi: 30–45 sn mi, daha kısa mı?
- Ranked'te sonuçlar eski maçlarla karışır: sezon ortasında mı, sezon başında mı açılsın?

**Karşılaştırma için sayfa parametresi (öneri, eklenmedi):** `?su=a`, `?su=b2`, `?su=c` yalnız bot maçlarında (Sıradan/Ranked) seçeneği açar, canlı ve oda bugünkü kuralla kalır (protokol gerekmez). Törehan aynı telefonda iki seçeneği art arda dener. Onay gelirse `js/kapisma.js` → `suHizi` ve `Taraf.suAdim` içine seçenek bayrağı eklenir; `tools/su-olcum.js` aynı seçenekleri ölçer.

## 7 · Ölçümü yeniden çalıştırma

```
node tools/su-olcum.js 40 docs/su-hizi/tmp          # bugün (tüm modeller, ~10 dk)
HIZLI=1 node tools/su-olcum.js 40                   # yalnız kendi kademesinin modeli
SECENEK=A TAKVIM_A='[[200,160,30],[200,175,30],[200,420,30],[200,540,30],[200,580,30]]' HIZLI=1 node tools/su-olcum.js 40
SECENEK=B LASTIK_M=25 HIZLI=1 node tools/su-olcum.js 40                       # ortak lastik
SECENEK=B LASTIK_KENDI=1 LASTIK_M=30 TAKVIM_A='[[200,120,30],[200,135,30],[200,330,30],[200,420,30],[200,450,30]]' HIZLI=1 node tools/su-olcum.js 40   # B2
SECENEK=R ORAN=0.85 RAMPA=6 IKI=45 BAS=10 HIZLI=1 node tools/su-olcum.js 40
```

Modeller: `K.GUCLER` botları (Acemi … Efsane) ve her birinin hatasız eşi (boş atış yok). Maçlar oyundaki `Mac` ile, iki taraf aynı model, su takvimi kademeyle eşit (Sıradan gibi). "Tehdit" ve "ekranda" iki tarafın yaşadığı her saniye örneklenir.

## 8 · Deneme: ortak su, yalnız hızlanır (v0.99.69, Görev 11b)

**Karar (Törehan 08/12):** ortak su kalır, yalnız hızlandırılır (§5'teki A yönü). B2 (kendi suyu) ve C (gösterge) seçilmedi. Telefonda karşılaştırmak için iki deneme takvimi eklendi.

| Bağlantı | Ne |
|---|---|
| https://thorehan.github.io/hoook/?su=a | deneme a |
| https://thorehan.github.io/hoook/?su=a2 | deneme a2 |
| https://thorehan.github.io/hoook/?su=0 | denemeyi kapatır (bugünkü kural) |

**Nasıl çalışır:**
- Parametre `sessionStorage`'a yazılır, oturum boyunca kalır (ana ekrana dönünce, rövanşta kaybolmaz). Uygulama kapanınca biter.
- Yalnız **bot maçlarında** (Sıradan ve Ranked bot) ve yalnız **Sudan Kaç**'ta uygulanır. Canlı ve arkadaş odası bugünkü kuralla oynar (`Mac` ağ maçında `suDeneme`'yi yok sayar). Protokol ve Worker değişmedi.
- Maçta üst satırda küçük mavi bir işaret görünür: "deneme: su a2" (EN: "test: water a2").
- **Ölçüm:** deneme maçının `ks_/kr_basla|bitti` olayları **gönderilmez** (`game.js` → `kapOlcum`). Böylece deneme maçları gerçek oyuncu sayılarına karışmaz. Altın, rank ve bot gücü bugünkü gibi işler.
- Parametresiz oyun bugünküyle birebir aynı. Rampasız takvimde `suHizi` aynı işlemi yapar. `tools/kapisma-olcum.js 6` çıktısı, ayar satırı dışında v0.99.67 regresyonuyla aynı.
- Kod: `js/kapisma.js` → `AYAR.su.deneme`, `suTakvim(kademe, deneme)`, `suHizi` (rampa), `Mac` (`o.suDeneme`). `js/game.js` → `SU_DENEME`.

**İki takvim** (`[suBas, suHiz0, suIki]`, Acemi … Efsane):

| | Takvim | Biçim |
|---|---|---|
| bugün | `[60,90,16]`, `[60,120,16]`, `[100,280,20]`, `[100,600,40]`, `[100,720,60]` | 3–5 m aşağıdan, tırmanışın %39–81'i, 16–60 sn'de iki kat |
| **a** | `[200,160,30]`, `[200,175,30]`, `[200,420,30]`, `[200,540,30]`, `[200,580,30]` | 10 m aşağıdan, tırmanışın ~%65'i, 30 sn'de iki kat |
| **a2** | `[160,192,50]`, `[160,216,50]`, `[160,528,50]`, `[160,672,50]`, `[160,720,50]`, **rampa 2 sn** | 8 m aşağıdan, ilk 2 sn hız 0'dan doğrusal artar, tırmanışın ~%80'i, 50 sn'de iki kat |

a2 nasıl seçildi: üç ortak su adayı ölçüldü (oran / rampa / iki kat / başlangıç).
- %80 / 1 sn / 60 sn / 10 m: maçlar 43–46 sn; Acemi ve İyi maçlarının %5'i 8 sn'den kısa (sınırda).
- %85 / 1 sn / 60 sn / 10 m: Acemi %13 erken; reddedildi.
- **%80 / 2 sn / 50 sn / 8 m:** en küçük en büyük ara, erken maç ≤ %3; a2 bu oldu.

**Karşılaştırma** (40 tohum / kademe; maçlar eşit kademe bot–bot; ara ve hatasız oyuncu tek başına koşudan):

| Ölçü | bugün | a | a2 |
|---|---|---|---|
| Eşit kademe süre medyan, A / O / İ / U / E (sn) | 40,9 / 35,1 / 42,9 / 41,1 / 43,7 | 34,0 / 38,3 / 34,0 / 39,3 / 39,3 | 34,9 / 37,6 / 31,1 / 39,2 / 39,4 |
| Acemi ara 5 / 10 / 20 / 30 sn (m) | 36 / 71 / 111 / 110 | 30 / 47 / 60 / 48 | 31 / 45 / 51 / 44 |
| Orta ara 5 / 10 / 20 / 30 sn (m) | 46 / 74 / 96 / 62 | 42 / 60 / 72 / 56 | 43 / 52 / 54 / 41 |
| İyi ara 5 / 10 / 20 / 30 sn (m) | 120 / 194 / 289 / 272 | 97 / 137 / 169 / 110 | 101 / 119 / 121 / 59 |
| En büyük ara, Acemi / Orta / İyi (m) | 126 / 105 / 313 | 73 / 82 / 189 | 65 / 64 / 152 |
| Su ekranda 3–20 sn (ara ≤ 30 m), A / O / İ | %3 / %4 / 0 | %19 / %9 / %2 | **%26 / %15 / %3** |
| 8 sn'den kısa maç, en kötü kademe | %3 (Acemi) | **%8 (Acemi)** | %3 (Acemi) |
| Hatasız Orta yanma (sn) | 37,4 | 43,8 | 45,9 |
| İlk Sıradan maçı, Acemi oyuncu kazanır | %53 | %55 | %57 |
| Boş atıştan sonra 6 sn içinde yanma, Acemi / Orta | %12 / %0 | %26 / %7 | %18 / %10 |

![Ara, a2](su-hizi/ara-a2.svg)

**Okuma:**
- İkisi de suyu yaklaştırıyor; a2 daha çok (Orta'da en büyük ara 105 → 64 m) ve erken yanmayı artırmıyor.
- a'da Acemi maçlarının %8'i 8 sn'den kısa; Fable'ın a2 için koyduğu %5 sınırını aşıyor. Telefonda "erken yanma haksız mı" sorusuna en çok a'da bakılmalı.
- **Ortak suyun sınırı:** Usta ve Efsane 40+ m/sn tırmanır; ilk saniyede 40 m açılırlar. Ortak ve yalnız saate bağlı suda bu kademelerde su ekrana ancak son saniyelerde gelir (a ve a2'de %0). Bunu ortak suyla değiştirmek, her duraklamada (0,7 sn) yanmak demek. Yakınlık asıl Acemi, Orta ve İyi'de (oyuncuların çoğu) kazanılır.
- Hatasız oyuncu yine yanar (a2'de Orta 45,9 sn): ortak üstel suyun doğası; maç süresi 31–40 sn.

**Canlıya geçiş (bu görevde yok):** Törehan telefonda bir takvim seçerse ayrı görev olur:
- İki istemci aynı suyu hesapladığı için yeni takvim ancak iki oyuncu da aynı sürümdeyse açılmalı. Bunun için protokol 4 gerekir: odada ve canlı eşleşmede iki taraf p4 ise yeni takvim, değilse bugünkü. Bu, makara ve 30 Saniye ile aynı yol: `js/kapisma-ag.js` → `odaKural`, `sunucu/src/oda-cekirdek.js` → `basla`. Worker'a yalnız bayrak eklenir, su hesabı eklenmez; Fable dağıtır.
- Aynı görevde "canlı hep Orta takvimi" bulgusu (§1) çözülmeli: ya bilinçli olarak tek takvim (Orta) kalır ya da `suKademe` iki oyuncudan zayıfın kademesiyle verilir. İkincisi gizli gücün sunucudan gelmesini ister.
- Ranked sezonunun ortasında açılırsa süre ölçümleri karışır; `kc_/kr_bitti` olaylarına takvim sürümü eklenmeli.

Ölçüm komutları:

```
SECENEK=a HIZLI=1 node tools/su-olcum.js 40 [svg klasörü]
SECENEK=a2 HIZLI=1 node tools/su-olcum.js 40 [svg klasörü]
```
