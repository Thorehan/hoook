# Makara Kuyu'ya giriyor (v0.99.57, 07/12/2026; herkese açık v0.99.59)

Görev: Fable, 07/12 (Törehan kararı). Makara halkası Sarnıç'tan ayrılıyor; Kuyu Hikâye bölümlerinde öğretiliyor ve modlarda sıklaşıyor.
Sarnıç gizli kalıyor; 167–206 bölümlerine, notlara ve eşyalara dokunulmadı. Bölüm sayısı ve numaralar değişmedi.

**Açık (v0.99.59, Törehan 07/12: "Denedim, aç"):** `MAKARA_VARSAYILAN = true` (`js/bolumler.js`). Karşılaştırma için oyunda `?makara=0`, Node'da `MAKARA=0` kapatır
(o koşuda Günlük/Haftalık skoru gönderilmez). v0.99.57–58'de gizliydi (`?makara=1`); kapalı hâl v0.99.56 ile birebir aynıydı (taban4). Yeni regresyon tabanı taban5.

Makara ayarı v0.99.47'deki gibi: pencere 70 (öğretim bölmesinde 110), itiş 520, doğru bırakıştan sonraki yükselişte yerçekimi %75.

Ekran görüntüleri: `docs/makara-hikaye/` (360 / 375 / 390 / 430).

---

## 1. Öğretim bölümü: 34 "Makara Rayı"

Törehan kararı: öğretim 80'de değil, daha erken, Maden ya da Kristal'de (25–45); sıkışmayan, yükselen su baskısı en az "uygula" bölümü.

**Seçim: 34 (bugün "Maden Yolu", Maden'in uygula bölümü).**
- 25–45 arasındaki öğretimler: kapı 25, sarkaç 28, alev 31, geçit 37, dal 41, izleyen su 45. En geniş boşluk 31 → 37.
- 34 bu boşluğun ortası: alevden 3, geçitten 3 bölüm uzak. Öbür adaylar (26–27, 29–30, 38–40, 42–44) iki öğretimin arasına 1–2 bölümle sıkışıyor.
- Öğretim bölümleri susuz (su 0): 34'ün su baskısı tamamen kalkıyor. Maden'de su 66 birim/sn yükselir; Kristal adayları izleyen suda (22 m).
- Hikâyeye oturuyor: eski maden kuyularında makara (vinç) vardı. Tebeşir 1: "Madenin eski makaraları hâlâ dönüyor."

**Tarif (bayrakla):** `{ tur: 'ogret', n: 15, dy: [175, 215], duzen: 'zikzak', makara: 3, ff: 1 }`, su 0, akış hedefi 6.
Kısa bölüm çarpanıyla 18 düğüm, 4 makara (öğretimde ray 440, pencere 110). 247 m, par 20.

| | TR | EN |
|---|---|---|
| Ad | Makara Rayı | Pulley Rail |
| İpucu (bölüm sayfası) | Bekçinin makarası: tutun, seni rayında yukarı taşır. Halka altın parçadayken bırak: fırlarsın. | The keeper pulley: hold on and it carries you up its rail. Let go while the ring is on the gold part to launch. |
| Tebeşir 1 (başta) | Madenin eski makaraları hâlâ dönüyor. | The old mine pulleys still turn. |
| Tebeşir 2 (ilk makara) | Tutun: makara seni rayında taşır. | Hold on: the pulley carries you up its rail. |
| Tebeşir 3 | Halka altın parçadayken bırak: fırlarsın. | Let go while the ring is on the gold part to launch. |
| Tebeşir 4 | Geç kalırsan tepede asılı kalırsın. Sıradakine atıl. | Too late and you hang at the top. Hook the next one. |

Tanıtım kartı ("Makara halkası", değişmedi): Hikâye'de ilk makara ekrana girince; Kapışma'da maç öncesi kart ekranında, kart görülmediyse, bir kez.
Kapışma'da kart VS perdesinin üstünde açılır (perde arkada soluk), kapanınca 3·2·1 başlar.

**Kapışma şartı:** `OGRENME`'ye değil `MAKARA.bolum = 34`'e bağlı (34'ü geçen oyuncunun parkurunda makara çıkar).

---

## 2. Pekiştirme ve seyrek kullanım

- Pekiştirme (her biri 2 makara): 35 Derin Maden, 36 Maden Ağzı (Maden finali), 38 Geçit ve Yay.
- Seyrek (4–5 bölümde bir, 2 makara): 42, 47, 52, 57, 62, 66, 72, 76, 80, 83.
- Bölme tarifinde `makara: 1`; kısa bölüm çarpanıyla 2 makara. İpucu listelerine "makara" eklendi (83'ün ipucu aynı).
- İkinci yolculuk aynı tariften: 117, 118, 119, 121, 125, 130, 135, 140, 145, 149, 155, 159, 163, 166.
  Öğretim bölmesi ikinci yolculukta "sına"ya döner (yazısız, pencere 70).
- Toplam 28 bölüm, 60 makara.

**Üretici (`gen.js`):**
- Bölme `makara: n`: bölmenin düğümlerine eşit aralıkla n yer seçilir; o yerden sonraki ilk ana halka makaraya döner. Sonraki düğümler rayın tepesinden kurulur.
- Rastgele sayı sırası değişmez; makara ek sayı çekmez.
- Makara düğümüne başka tür konmaz (ateşböceği seçeneği, geçit, kapı, dal, zincir halkası, akıntı).
- Öbür bölümler birebir aynı (`tools/makara-hikaye-test.js`: bayrak açık/kapalı, değişmeyen 138 bölüm aynı; makarasız türlerin sayısı aynı; ray boş; tepeden ulaşılan halka, panel ya da kova var).

---

## 3. Değişen bölümler: önce / sonra

Ölçüm: `tools/makara-hikaye-denge.js` (sarnic-denge modelleri, Kuyu kısa bölümlerine uyarlandı). İlk yolculuk 4 deneme, ikinci yolculuk 12 deneme.
Geç: makarada tepeye kadar taşınır. Doğru an: altın parçada bırakır. Süreler saniye, ortanca.

**İlk yolculuk**

| Bölüm | Uzunluk m | Par | Akış hedefi | Hatasız geç | Hatasız doğru an | Akış %5 | Akış madalyası | Spam geçen |
|---|---|---|---|---|---|---|---|---|
| 34 Makara Rayı | 252 → 247 | 31 → 20 | x11 → x6 | 28,3 → 20,6 | 28,3 → 11,9 | 7,3 → 9,5 | %100 → %75 | 4/4 → 0/4 |
| 35 Derin Maden | 292 → 338 | 34 | x12 | 32,6 → 35,0 | 32,6 → 29,3 | 7,9 → 11,6 | %100 | 4/4 → 0/4 |
| 36 Maden Ağzı | 447 → 491 | 52 | x11 | 47,9 → 49,0 | 47,9 → 45,3 | 12,0 → 13,8 | %100 | 4/4 → 2/4 |
| 38 Geçit ve Yay | 295 → 343 | 35 | x12 | 32,6 → 31,4 | 32,6 → 29,2 | 7,4 → 9,9 | %100 → %75 | 4/4 → 0/4 |
| 42 Erken Bırak | 300 → 348 | 35 | x12 | 33,7 → 34,7 | 33,7 → 30,1 | 7,8 → 9,7 | %100 | 4/4 → 0/4 |
| 47 İşarete Bak | 322 → 368 | 38 | x13 | 35,7 → 37,5 | 35,7 → 31,1 | 9,6 → 14,5 | %100 | 4/4 → 1/4 |
| 52 Zincir Yolu | 357 → 401 | 40 | x13 | 37,6 → 38,7 | 37,6 → 33,8 | 12,0 → 13,6 | %100 | 4/4 → 0/4 |
| 57 Kristal Yolu | 293 → 339 | 35 | x12 | 31,2 → 29,0 | 31,2 → 27,3 | 7,9 → 9,4 | %100 → %75 | 4/4 → 4/4 |
| 62 Dar Merdiven | 325 → 371 | 38 | x14 | 32,8 → 34,2 | 32,8 → 30,6 | 7,9 → 9,6 | %100 | 4/4 → 1/4 |
| 66 Yaylar ve Geçitler | 321 → 367 | 38 | x13 | 37,2 → 35,3 | 37,2 → 34,2 | 7,5 → 9,8 | %100 | 4/4 → 2/4 |
| 72 Uzun Akış | 367 → 413 | 41 | x16 | 39,7 → 40,8 | 39,7 → 36,5 | 9,0 → 11,0 | %100 | 4/4 → 0/4 |
| 76 İki Yol ve Akıntı | 362 → 410 | 41 | x16 | 35,9 → 36,8 | 35,9 → 36,1 | 8,7 → 11,7 | %100 → %75 | 4/4 → 3/4 |
| 80 Son Kuyu | 291 → 339 | 35 | x12 | 32,8 → 35,5 | 32,8 → 30,9 | 8,1 → 11,1 | %100 | 4/4 → 0/4 |
| 83 Fener | 534 → 582 | 62 | x13 | 58,3 → 58,9 | 58,3 → 56,7 | 14,5 → 15,8 | %100 | 4/4 → 0/4 |

**İkinci yolculuk (12 deneme)**

| Bölüm | Uzunluk m | Hatasız geç | Hatasız doğru an | Akış %5 | Akış madalyası | Spam geçen |
|---|---|---|---|---|---|---|
| 117 (34) | 267 → 262 | 29,0 → 21,1 | 29,0 → 11,0 | 6,9 → 8,2 | %100 | 4/4 → 1/4 |
| 118 (35) | 302 → 346 | 32,9 → 34,4 | 32,9 → 28,9 | 8,4 → 10,4 | %100 | 4/4 → 0/4 |
| 119 (36) | 468 → 516 | 48,5 → 49,5 | 48,5 → 45,8 | 11,9 → 13,9 | %100 | 4/4 → 1/4 |
| 121 (38) | 303 → 347 | 32,9 → 32,2 | 32,9 → 29,3 | 8,0 → 9,5 | %100 | 4/4 → 0/4 |
| 125 (42) | 309 → 357 | 32,3 → 33,2 | 32,3 → 30,4 | 7,8 → 10,5 | %100 | 4/4 → 1/4 |
| 130 (47) | 338 → 382 | 36,6 → 37,3 | 36,6 → 33,0 | 8,7 → 10,9 | %92 → %100 | 4/4 → 0/4 |
| 135 (52) | 369 → 415 | 38,9 → 39,7 | 38,9 → 36,0 | 9,3 → 11,3 | %100 | 3/4 → 0/4 |
| 140 (57) | 309 → 355 | 29,6 → 33,4 | 29,6 → 29,0 | 8,7 → 10,0 | %100 | 4/4 → 1/4 |
| 145 (62) | 344 → 392 | 35,5 → 36,4 | 35,5 → 33,7 | 8,5 → 10,4 | %100 | 4/4 → 0/4 |
| 149 (66) | 335 → 383 | 35,2 → 36,6 | 35,2 → 32,7 | 8,3 → 10,7 | %100 | 4/4 → 0/4 |
| 155 (72) | 380 → 428 | 39,9 → 40,3 | 39,9 → 37,1 | 9,7 → 12,0 | %100 | 3/4 → 0/4 |
| 159 (76) | 381 → 429 | 37,4 → 38,4 | 37,4 → 36,4 | 10,0 → 11,9 | %100 → %92 | 3/4 → 0/4 |
| 163 (80) | 310 → 358 | 34,6 → 35,4 | 34,6 → 31,2 | 8,1 → 10,3 | %92 → %100 | 4/4 → 0/4 |
| 166 (83) | 566 → 612 | 58,0 → 58,7 | 58,0 → 55,7 | 15,2 → 16,5 | %100 | 3/4 → 0/4 |

**Kurallar (28 bölüm):**
- Hatasız oyuncu hiç yanmıyor, her bölümü bitiriyor. Tek taraf (sağ, sol; yeni ve eski tampon kipi) hiçbir bölümü geçmiyor.
- Doğru an her bölümde geç bırakıştan hızlı (bugün makara olmadığı için eşit).
- Spam belirgin zayıfladı: bugün 28 bölümün hepsinde 3–4/4; makarayla çoğunda 0/4. "Spam temkinli %5'ten hızlı" listesi önce 36, 38, 57, 76, 80 (ilk) ve 34, 47, 62 (ikinci); sonra boş.
- Bölümler ~46 m uzuyor (iki ray), ama hatasız süre ±2 sn içinde: ray kendi uzunluğunu taşıyor. Doğru anda bırakan 1–4 sn kazanıyor. 34 kısaldı: 28 → 12–21 sn.
- **İkinci yolculuk akış madalyası (12 deneme):** "akış %5" her bölümde %92–100. Hedef düşürmeye gerek yok.
- **Ateşböceği madalyası:** ilk yolculukta hiçbir modelin alamadığı bölümler 38, 52, 72, 80, 83 → 52, 72, 83 (zincirli bölümler; makarasızken de öyle).
  İkinci yolculukta 125 (42) eklendi: makarasızken yalnız "toplayan akış" %50 alıyordu, makarayla doğru anda bırakan ara halkayı atlıyor.
  40 denemelik aramada "geç bırakan toplayıcı" 2/40 alıyor; yani hızlı yol ile ateşböceği arasında seçim. Değiştirilmedi.

**Eski araçlarla (makara bilmeyen modeller):**
- `KISA=1 MAKARA=1 node tools/hikaye-denge.js 4 34 83` ve `IKINCI=1`: tek taraf 0, temkinli %5'in bitiremediği 0.
  "Akış %5" modeli makarada ipi hemen bırakıp aynı makaraya yeniden tutunuyor (döngü); 34, 35, 66'nın ikinci yolculuğunda 300 sn'ye takılıyor. Bu modelin kusuru: makara bilen araçta erken bırakan model her bölümü geçiyor.
- `MAKARA=1 node tools/zincir-olcum.js`: zincirli 18 bölümde hiçbir modelin tamamlayamadığı 0 (kural tutuyor). 52, 72, 135, 155'te makara bilmeyen akış modellerinin tamamlama oranı düştü (aynı döngü); "akış geç" modeli aynı düzeyde.

**Kayıt:**
- Eski rekor, madalya ve yıldızlar silinmez; ateşböceği yeniden ödenmez (`odenen`).
- Hayaletler: makaralı 28 bölümün hayaletleri bir kez silinir (`save.hikayeV` 6 → 7, `js/gecis.js` → `makaraSifirla`; yalnız makara açıkken).
  Test `tools/gecis-test.js` (yalnız makaralı bölümler silinir, rekor ve ödenen ateşböceği kalır, ikinci kez çalışmaz).

---

## 4. Modlarda sıklık

**Değişiklikler (bayrakla):**
1. Akıntı denetimi gerçek çakışma: ray şeridi akıntı dikdörtgenine değiyorsa makara olmaz.
2. Yan makara: yerinde çevirme olmazsa karar noktasının karşı yanına ya da duvar dibine (x 30 / 330) yeni makara halkası.
   Adaylar sabit sırayla denenir, rastgele sayı çekmez; ana yol ve öbür halkalar aynı kalır.
3. Güç denetimi: kanat c−2..c+9, öbür güçler ±1 düğüm.
4. Aralık: `ayar.makaraAra`.

**Aralık seçimi** (Fable: "6'yı da ölç, kurallar tutuyorsa 6, tutmuyorsa 8 ve sayılar"):

Günlük Kuyu, `node tools/makara-mod-olcum.js`, bitiş 500 m:

| Aralık | Tohum | Makara / koşu | Düğümde bir | Sonuç |
|---|---|---|---|---|
| 6 | 12 | 4,5 | 12,5 | **tutmuyor:** "hatasız geç" 2/12 yandı |
| 8 | 24 | 3,8 | 15,0 | **tutmuyor:** temkinli %10 yanması 1 → 4 (2'si makaradan sonraki 4 sn içinde) |
| 10 | 24 | 3,2 (2,3'ü yan) | 17,5 | **tutuyor** |

Aralık 10, 24 tohum: hatasız (geç, pencere, erken) 24/24 vardı, 0 yandı, 0,4–2,7 sn kazanıyor; temkinli %5 1 → 1, temkinli %10 1 → 1;
akış modelleri +0,1–0,4 sn; spam 21/24 → 21/24, +0,0 sn (temkinliden hızlı değil); tek taraf hiç varamıyor.

Kapışma, `MAKARA=1 MK_ARA=n node tools/kapisma-olcum.js 12 yaris|otuz`:

| Aralık | Yarış | 30 Saniye |
|---|---|---|
| 6 | **tek taraf Acemi'ye 1-11** | tamam |
| 8 | tamam | **tek taraf Acemi'ye 1-11** |
| 10 | tamam: tek taraf 0/12; spam İyi'ye 1-11; eşit güç 5-7, 5-7, 7-5, 4-8, 4-8 | tamam: tek taraf 0/12; spam İyi'ye 0-12; eşit güç 8-4, 7-5, 4-8, 5-7, 8-4 |

**Karar: 6 ve 8 kuralları tutmadı; Günlük ve Kapışma aralık 10** (`game.js` → `MAKARA_ARA_GUNLUK`, `kapisma.js` → `MAKARA.ara`).
Bugünkü yerleşimle (yerinde çevirme, aralık 10) Günlük 500 m'de 1,3 makara düşüyordu; şimdi 3,2.

**Başlangıç günü:** `MAKARA_GUNLUK` = 2026-12-08 (açılışın ertesi günü). 07/12 ve önceki Günlük parkurları birebir aynı: `node tools/makara-gunluk-test.js` (21 gün makaralı/makarasız aynı, 08–14/12'de 600 m'de 2–5 makara).
Haftalık ve Sudan Kaç'a girmez. 30 Saniye'de makara ve alev itişi toplanmaz (`itisTek`).

**Bayrak ve çevrimiçi:**
- `?makara=1` ile oynanan Günlük ve Haftalık skor tablosuna gönderilmez (sonuç kartında "Makara denemesi: skor tabloya gönderilmedi.").
- `?sarnic=1` artık makarayı açmaz.
- **Arkadaş odası, protokol 3:** iki istemci p ≥ 3 ise sunucu `basla`'da `makara: true` gönderir (yeniden bağlanmada da). Biri eski sürümse makarasız.
  v0.99.58: Worker protokol 3 ile dağıtıldı (Fable 07/12, sürüm 6b38d0ff); `kapisma-ag.js` → `ODA_MAKARA = true`. İstemci p3'ü yalnız makara açıkken gönderir (`?makara=1`); bayraksız istemci p2, yani makara açılana dek odada makara yok.
  Canlı deneme `node tools/oda-uctan.js canli`: 3/3 → puan + makara, 3/2 → puan, makarasız; 2/2, 1/2, 2/1, 1/1 eskisi gibi.
  Testler: `tools/oda-cekirdek-test.js` (3/3 → makara, 3/2 → yok, 1/3 → hız + yok, rövanş, yeniden bağlanma), `ODA_P=3 node tools/oda-uctan.js hizli` (makara var/var, üç modda sonuç ağsız maçla aynı), `ODA_P=2` (yok/yok).
- **Kapışma tohum havuzu (`HAVUZ`):** açılışta makaralı parkurla yeniden elenir (`HAVUZ=1`).

---

## 5. Açılış (v0.99.59, 07/12/2026, yapıldı)
1. `MAKARA_VARSAYILAN = true` (`bolumler.js`); `?makara=0` / `MAKARA=0` kapatır. `MAKARA_GUNLUK` = 2026-12-08 (`game.js`). `KAP.MAKARA.acik` bayrağı izler (`kapisma.js` varsayılanı da true).
2. Kapışma tohum havuzu `HAVUZ=1` ile yeniden elendi: Yarış ve 30 Saniye tohumu makaralı ve makarasız parkurda ikisinde de uygun olmalı (34'ü geçen ve geçmeyen oyuncu aynı havuzdan). Sudan Kaç havuzu aynı.
3. `ODA_MAKARA = true` (v0.99.58); bayrak açık olduğu için istemci artık p3 gönderir. Eski sürümdeki biriyle oda makarasız.
4. Hayalet silme açılışta kendiliğinden (`hikayeV 7`).
5. Sarnıç açılırsa 167 makarayı ikinci kez öğretir: o gün 167–176'nın öğretim yazıları "hatırlatma"ya çevrilebilir (bu görevde dokunulmadı).
6. `tools/bot.js` makaraya biner (rotada makara adımı rayın tepesine varınca sürer); 28 bölüm rahat, akış ve ateşböceği rotasıyla geçer, `MAKARA=0` çıktısı taban4 ile birebir. Bayraksız adres görüntüleri `docs/makara-hikaye/acik-sayfa-360.jpg`, `acik-sayfa-430.jpg`, `acik-oyun-430.jpg`.
7. Bilinen ölçüm kusuru: `hikaye-denge` ve `zincir-olcum` akış modelleri makarada döngüye girer (makaralı bölümlerde süre uzar, zincir oranı düşer); oyunun değil modelin sorunu, `tools/makara-hikaye-denge.js` makaralı bölümlerin asıl ölçümüdür.
