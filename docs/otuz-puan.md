# 30 Saniye · hız + yükseklik puanı (v0.99.54, onay bekliyor)

Törehan'ın kararı (07/12): 30 Saniye'de kazanan, hız ve yükseklikten kurulan bir puanla belirlenir. Fable'ın hedefleri:
- tek taraf Acemi, Orta ve İyi'ye karşı 0/12,
- üst kademe alttakini yener (Orta–Acemi de),
- eşit güçteki maçlar dengeli kalır,
- spam İyi'ye kaybeder.

**Durum:** kod yazıldı, bayrak arkasında ve kapalı. Yalnız deneme adresinde açılır: `?otuz=yeni` (örnek: `?kapisma=otuz&bot=1&otuz=yeni`). Onaydan önce yayına açılmaz. Bayraksız her şey bugünkü gibi (regresyon taban3 ile birebir).

## 1 · Formül

**Puan = en yüksek hız (m/sn) + yükseklik (m) ÷ 3**, tam sayıya yuvarlanır (`kapisma.js` → `otuzPuan`, `OTUZ.bol = 3`).
- Puan yüksek olan kazanır.
- Puanlar eşitse en yüksek hızı büyük olan kazanır. O da eşitse berabere.

Örnek: 127 m/sn, 943 m → 127 + 314 = **442**. Orta bot ~83 m/sn, ~400 m → ~216.

### Denenen formüller

Ham veri: her eşleşmede iki tarafın en yüksek hızı ve yüksekliği, makaralı parkur, `HAVUZ.otuz`'un ilk 12 tohumu. Botlar maçın skoruna bakmadığı için aynı maçlar her formülle yeniden puanlandı.

| Eşleşme | Eski: yalnız hız | hız + m × 0,2 | hız + m ÷ 4 | **hız + m ÷ 3** | hız + m ÷ 2 |
|---|---|---|---|---|---|
| Acemi = Acemi | 4-8 | 4-8 | 4-8 | 4-8 | 4-8 |
| Orta = Orta | 6-6 | 8-4 | 8-4 | 9-3 | 9-3 |
| İyi = İyi | 7-5 | 7-5 | 6-6 | 5-7 | 5-7 |
| Usta = Usta | 3-8 (1 ber.) | 8-4 | 8-4 | 8-4 | 8-4 |
| Efsane = Efsane | 7-4 (1 ber.) | 9-3 | 9-3 | 9-3 | 9-3 |
| Orta > Acemi | **5-7** | 10-2 | 10-2 | 10-2 | 11-1 |
| Usta > İyi | 9-3 | 12-0 | 12-0 | 12-0 | 12-0 |
| Efsane > Usta | 8-3 (1 ber.) | 12-0 | 12-0 | 12-0 | 12-0 |
| İyi > Orta, Efsane > Orta | 12-0 | 12-0 | 12-0 | 12-0 | 12-0 |
| Spam – İyi | 1-11 | 1-11 | 1-11 | 1-11 | 0-12 |
| Spam – Acemi | 10-2 | 12-0 | 12-0 | 12-0 | 12-0 |
| **Tek taraf – Acemi** | **7-5** | 2-10 | 2-10 | **1-11** | 1-11 |
| **Tek taraf – Orta** | **7-5** | 0-12 | 0-12 | **0-12** | 0-12 |
| Tek taraf – İyi | 1-11 | 0-12 | 0-12 | 0-12 | 0-12 |

24 maçta da (aynı havuzun ilk 24 tohumu) en iyi ikisi aynı çıkıyor:

| | ÷ 3 | ÷ 2 |
|---|---|---|
| Tek taraf: Acemi / Orta / İyi | 2 / 1 / 0 | 2 / 1 / 0 |
| Orta > Acemi | 19-5 | 20-4 |
| Spam – İyi | 1-23 | 0-24 |

İki oranlı formül de denendi: "hız ve yüksekliğin rakibe oranlarının toplamı" ve "hız × yükseklik". Tek taraf sonucu 3 / 1 / 0, Orta > Acemi 19-5. ÷ 3'ten iyi değiller ve oyuncuya tek bir sayı olarak gösterilemiyorlar (puan rakibe bağlı).

**Seçim: ÷ 3.** ÷ 2 neredeyse aynı sonucu veriyor, ama hızın payı küçülüyor ve mod "30 saniyede yükseklik"e döner (Yarış'a benzer). ÷ 3'te iki eşit oyuncu arasındaki ~5 m/sn hız farkı ile ~15 m yükseklik farkı aynı ağırlıkta.

### Resmî ölçüm (`OTUZ_YENI=1 node tools/kapisma-olcum.js 12 otuz`, yuvarlanmış puanla)

| | Makarasız | Makaralı |
|---|---|---|
| Eşit güç (Acemi…Efsane) | 5-7, 8-4, 3-9, 8-4, 7-5 | 4-8, 9-3, 5-7, 8-4, 9-3 |
| Orta > Acemi | 10-2 | 10-2 |
| İyi > Orta, Usta > İyi, Efsane > Usta, Efsane > Orta | 12-0, 12-0, 12-0, 12-0 | 12-0, 12-0, 12-0, 12-0 |
| Spam – İyi / Acemi | 0-12 / 12-0 | 1-11 / 12-0 |
| Tek taraf – Acemi / Orta / İyi | **2 / 0 / 0** | **1 / 0 / 0** |
| Eski kural, tek taraf | 6 / 7 / 1 | 7 / 7 / 1 |

### Neden 0/12 olmuyor

Tek tarafın Acemi'yi yendiği kalan maçta (havuzun 11. tohumu) tek taraf Acemi'den **hem hızlı hem yüksek**: 87 m/sn ve 392 m, Acemi'de 78 m/sn ve 379 m. Hızı ve yüksekliği ödüllendiren hiçbir formül bu maçı Acemi'ye veremez. Acemi botu %10 hata yapıyor; bu tohumda tek taraf ondan iyi tırmanıyor.

Sıfıra indirmenin yolları (karar Fable'da, bu sürümde yok):
- Acemi botunu biraz güçlendirmek (hata %10 → %8).
- Puana üçüncü bir ölçü eklemek (ör. akış ya da TAM bırakış). Formül uzar, oyuncuya anlatması zorlaşır.

## 2 · Oyuncuya görünen kısım (yaklaşım)

Arayüz ilkeleri: tırmanırken büyük yazı yok, mini yazı ≤14 px, büyüme animasyonu yok, 44 px dokunma alanı. Yeni öğe eklenmedi; var olan dört yer değişti.

1. **Maç başı kartı (VS):** mod satırı "Puan: en yüksek hız + yükseklik ÷ 3". Kuralın tek açıklandığı yer burası.
2. **Maç içi gösterge:** soldaki çip artık **puan** (büyük sayı). Altında 9,5 px mini satır "99 m/sn · 496 m": puanın nereden geldiği görünür. Sağdaki rakip çipi rakibin puanı. Yeni en yüksek hızda çip yine zıplar (bugünkü his). Puan yükseldikçe sayı sürekli artar; zıplama yalnız hız rekorunda.
3. **Sonuç kartı:** başlık altında "Puanı yüksek olan kazanır". Her satırda sağda büyük "442 puan", altında küçük "127 m/sn · 943 m". Kazananın puanı sarı.
4. **Mod seçimi (Sıradan):** 30 Saniye kartının alt yazısı "Hız + yükseklik puanı · 30 sn". Arkadaş odasında mod seçerken eski yazı kalır (oda eski kuralda, aşağıda).

İngilizce: "Score: top speed + height ÷ 3", "Higher score wins", "Speed + height score · 30 s", "{p} points".

Ekran görüntüleri (`docs/otuz/`, gerçek tarayıcı, 360×640, 375×667, 390×844, 430×932):
- `otuz-mac-*.jpg`: maç içi, 14. saniye
- `otuz-sonuc-*.jpg`: sonuç kartı
- `otuz-giris-375.jpg`: VS kartı

Oyuncu tarafı İyi bot ile oynatıldı (`KuyuDebug`), rakip Orta.

## 3 · Kayıtlar, Elo ve arkadaş odası (sürüm uyumu)

- **Kayıtlı maçlar ve Elo geriye dönük değişmez:** kayıtta yalnız sonuç (galip/yenik/berabere) ve rank puanı var. Yeni kural yalnız açıldıktan sonraki maçları etkiler. Bot dönemi rankı da aynı yoldan işler (`RNK.isle`).
- **v0.99.55 (Törehan onayı 07/12):** bot maçlarında (sıradan, ranked) puan kuralı varsayılan; `?otuz=eski` (Node `OTUZ_ESKI=1`) eski hız kuralı. Kalan tek taraf galibiyeti (havuz tohumu 10) Fable kararıyla olduğu gibi: üçüncü ölçüt yok, Acemi botu aynı; canlı eşleşmede yeniden bakılır.
- **Arkadaş odası: protokol 2 (v0.99.55, yazıldı; Worker dağıtımı Fable'da).**
  1. `kapisma-ag.js`: `PROTOKOL` 2, `PROTOKOL_DESTEK` [1, 2]; `SINIR.otuz.kural` 'puan', `SINIR.otuz.bol` 3; `otuzPuan` (kapisma.js ile aynı, test denetler); `odaKural(pA, pB)`: iki oyuncu da 2 ise 'puan', değilse 'hiz'; `agKarar(mod, a, b, kural)` ve `zorlaKarar` kural alır. Özet iletisi değişmedi (`maxVy`, `m` zaten var).
  2. Sunucu (`oda-cekirdek.js`): `merhaba.p` 1 ya da 2 kabul edilir (başkası `surum`); koltuğun protokolü her bağlanışta `K.p`'ye yazılır. Maç başlarken (rövanş dahil) `M.kural = odaKural(kuran.p, misafir.p)` ve `basla` iletisine `kural` eklenir. Karar `M.kural` ile; kuralı yazılmamış eski maç durumu (dağıtım sırasında süren maç) 'hiz'.
  3. Eski istemci (protokol 1): değişmeden girer, `basla.kural`'ı yok sayar; odada o varken kural zaten hız, iki uç aynı sonucu görür. "Oyunu güncelle" uyarısı gerekmedi.
  4. Yeni istemci: `basla.kural`'ı ag nesnesine yazar (`arkadas.js`), `otuzYeni(ag)` → `ag.kural === 'puan'`; maç kartı, puan çipi, sonuç kartı ona göre.
  5. Sıra: önce Worker. İstemci, `ODA_PUAN` false iken protokol 1 gönderir (`ISTEMCI_P`): eski Worker 2'yi `surum` diye reddederdi. Fable "dağıtıldı" deyince `ODA_PUAN = true` (tek satır), oda mod listesindeki alt yazı da puana döner.
  6. Testler: `oda-test.js` (kural eşleşmesi 30 Saniye iki kuralla, `otuzPuan` iki dosyada aynı, `odaKural`), `oda-cekirdek-test.js` (protokol 1/1, 1/2, 2/1 → hız; 2/2 → puan; eski maç durumu → hız; rövanşta kural), `oda-uctan.js hizli` gerçek Worker koduyla (`ODA_P=1` eski istemci): ikisi de ✓.
- **v0.99.56:** Worker dağıtıldı (Fable 07/12, 85fc39c), `ODA_PUAN` true. Canlı deneme (`node tools/oda-uctan.js canli`, gerçek Worker): 2/2 → puan, 1/2 · 2/1 · 1/1 → hız; rövanşta kural aynı; iki istemci aynı sonuç, ağsız maçla aynı kazanan. `/oda/saglik` `{ protokol: 2, destek: [1, 2] }` (sonraki Worker dağıtımıyla).
- Ranked (bot) maçlar istemcide karar verir; ağ ranked'i gelince aynı protokol yolu.
