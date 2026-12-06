# İstişare 11 · Online 1v1 "Kapışma" (05/12/2026)

> Kararlar Törehan'ın (05/12/2026); görevler Fable istişare sohbetinden ("Hook oyunu online sistem değerlendirmesi" oturumu) gelir. Bu oturum (Hoook! geliştirme) uygular. Belirsizlik ve karar gereken noktalar Fable'a yazılır; Törehan'a Fable sorar.

## Törehan'ın kesin kararları

1. **1v1, saf paralel:** iki oyuncu aynı kuyuda tırmanır, birbirine dokunamaz, çarpışma yok.
2. **Rakip soluk görünür:** "aşırı dikkat çekici olmamalı, tamamen görmek dikkati bozabilir". Silik siluet, ince ip; rakibin efekti, sesi, titreşimi yok.
3. **Hedef canlı eşleşme;** şimdilik test için rakip **bot**. Canlı eşleşme sonraki aşama (Görev 5; Görev 4 aylık pass).
4. **Üç mod:**
   - **Yarış:** ilk tepeye varan kazanır. Ölme yok, su yok; hata zaman kaybettirir.
   - **30 Saniye:** 30 sn içinde en yüksek anlık hıza ulaşan kazanır.
   - **Sudan Kaç:** su yükselir ve zamanla hızlanır; hayatta kalan kazanır.
5. **Sıradan kapışma** ücretsiz, oyuncu modu kendi seçer. **Ranked**'de eşleşme bulununca mod çarkla rastgele seçilir; oyuncular seçemez. Ranked girişi altınla ödenir (Görev 2).
6. Maç içi özel görevler ve rank kademeleri (Bronze … Challenger) olacak (Görev 3). Maçın kazananı her zaman ana modu kazanandır.

## Çalışma kuralı (Fable'dan)

- Törehan'a doğrudan soru sorulmaz; soru ve kararlar Fable'a yazılır, cevaba bağlı olmayan işlerle devam edilir.
- Arayüz ilkesi geçerli: önce yaklaşım, sonra onay (onay Törehan'dan Fable üzerinden).
- "Varsayılan" yazan maddeler Fable'ın seçimi, Törehan'ın açık kararı değil; değişirse bildirilir.
- Paket 1 (yüzen halka) Görev 3'ten sonra, Görev 4'ten önce (Törehan 05/12); kapsamı ayrı görev olarak gelir.

## Görevler ve sıra

| Görev | Kapsam | Durum |
|---|---|---|
| **1** | Üç modu bota karşı oynanır hâle getirmek (mekanik çekirdek, menüde görünmez, adres parametresiyle) ve arayüz yaklaşımı | Adım B v0.99.31; Adım C v0.99.35'te menüde (`docs/istisare-11-arayuz.md`, `docs/istisare-11-ana-ekran.md`) |
| 2 | Altın (İngilizce coin) parası ve ranked giriş ekonomisi; "altın zincir" mekaniğinin adı "parlak zincir" oldu | v0.99.33 mekanik; v0.99.35 arayüz ve ranked ücreti menüde |
| 3 | Rank kademeleri, puan dengesi, maç içi özel görevler | ✅ v0.99.36 mekanik, v0.99.37 arayüz + aylık sezon + sezon ödülü (açık; `docs/istisare-11-rank.md`) |
| Paket 1 | İlk kuyu paketi (yüzen halka); kapsamı ayrı görev | Görev 3'ten sonra |
| 4 | Aylık pass | bekliyor |
| 5a | Canlı maç çekirdeği + arkadaş odası (Durable Object, sıradan sayılır) | arayüz yaklaşımı ve kurulum adımları `docs/istisare-11-arkadas-odasi.md` (06/12, onay bekliyor) |
| 5b | Genel eşleşme, sunucuda cüzdan ve rank, tam doğrulama. **Canlı ranked bağlı hesap ister (Google/Apple); misafir sıradan ve arkadaş odası oynar** (Fable 05/12). 5a'da misafir kimliği sonradan bağlı hesaba taşınabilir tasarlanır | bekliyor |

## Görev 1 · Mekanik çekirdek (Adım B)

- **İki ayrı sim:** oyuncu ve rakip aynı tanım ve tohumla kendi sim'inde koşar. Rakip bir **rakip kaynağı** arayüzünün arkasında (şimdi bot, sonra ağ); ekrana yalnız konum akışıyla çizilir; sonuç sim zamanına göre belirlenir; oyuncunun dokunuş günlüğü tutulur (ileride sunucu doğrulaması).
- **Bot:** oyuncu modellerinden oyun içi rakip; güç kademeleri (temkinli → akış), insan gibi hata payı; arayüzde "yapay" etiketi.
- **Yarış:** bitişli kuyu. Su ve sönme yok. Düşüş kuralı (varsayılan): tutunulan en yüksek yerin ~520 birim altına inen, ~1 sn sonra son tutunduğu halkaya döner. İlk varan kazanır, maç biter; kaybeden kalan mesafesini görür. Hedef: ortalama oyuncu 30–40 sn.
- **30 Saniye:** sınırsız kuyu, tam 30 sn; kazanan en yüksek anlık **yukarı** hız; bu modda hız tavanı (MAXV) yükselir. Beraberlikte daha yüksekte olan kazanır. Uçuş ve ip çekme hızı sabit kuralı aynen. Düşüş kuralı Yarış'taki gibi.
- **Sudan Kaç:** iki oyuncuya aynı su; takvimi sim zamanına bağlı, yakından başlar, hızlanarak yükselir. İlk sönen kaybeder; aynı adımda sönerlerse yüksekte olan kazanır. Hedef 35–50 sn.
- **Parkur:** ateşböceği, duvar yazısı, fener, öğret bölmesi yok; yol ayrımları ve hız halkaları var. Varsayılan: yalnız oyuncunun Hikâye'de öğrendiği halka türleri. Tohumlar botla önceden elenmiş havuzdan.
- **Çark:** ranked akışında mod tohumdan rastgele (ileride sunucu); sıradanda oyuncu seçer. Bu görevde ücret, altın, rank puanı yok.
- **Dokunulmayacaklar:** Hikâye, Günlük, Haftalık, mevcut tohumlar ve üreticinin rastgele sayı sırası birebir aynı; mevcut ölçümler öncekiyle aynı.
- **Ölçüm aracı:** mod başına bot-bot maçları. Kabul: tek tarafa basan hiçbir modda kazanamaz; spam akış botuna her modda açık farkla kaybeder; eşit güçte iki botun maçları yakın biter; süreler hedef aralıkta.

## Görev 1 · Arayüz yaklaşımı (Adım C)

Giriş noktası (varsayılan: Yarışma sekmesi, 10. bölümden sonra), sıradan/ranked seçimi, mod seçimi, "rakip aranıyor", çark, geri sayım, maç içi üst panel, soluk rakip ve mini yükseklik göstergesi, sonuç kartı, rövanş; durumlar; dört ekran boyutu; "tırmanırken büyük yazı yok"; Askıda Menü dili. Yaklaşım Fable'a gönderilir; onay gelene kadar menüye bağlanmaz.

## Uygulama günlüğü

### v0.99.42 (06/12/2026) · Görev 5a: arkadaş odası

- Uygulama, ölçümler, riskler ve yayın adımları `docs/istisare-11-arkadas-odasi.md` (§12 Törehan'ın adımları, §13 ölçümler). Sunucu: `sunucu/src/oda.js` (Durable Object, Hibernation), `sunucu/src/oda-cekirdek.js` (protokol 1, saf mantık, testli), `index.js` → `POST /oda`, `GET /oda/<kod>`, `/oda/<kod>/ws`, `GET /oda/saglik`; D1 `oda`, `oda_sinir` (kendiliğinden kurulur). İstemci: `js/kapisma-ag.js` (özet, karar, makullük, ağ kaynağı), `js/oda.js` (bağlantı), `js/arkadas.js` (arayüz), `game.js` ağ maçı.
- Bu sürümde yalnız `?online=yerel`; Worker yüklenince etiketi canlıda açan küçük sürüm gelir.

### v0.99.41 (06/12/2026) · açılış yolu

- Fable onayıyla `docs/istisare-11-acilis-yolu.md` a–f uygulandı (ayrıntı ve görüntüler o belgede, "Uygulama v0.99.41"). Sonuç kartı satırı en yakın açılışı gösterir (1–35); kilitli Ranked çubuğu sarı.
- Kapışma etkisi: kilitli Ranked kartında çubuk ve "27/36"; altın hediye kartı kapanınca sikkeler hapa uçar, Kapışma etiketi parlar ve salınır.

### v0.99.40 (06/12/2026) · bildirim hatası, açılış yolu yaklaşımı

- Bildirim (`.bildirim`, katman 40) alt sayfaların (`.katman-ust`, 60) arkasında kalıyordu: Kapışma sayfasında kilitli Ranked'e dokununca "Ranked 36. bölümü geçince açılır · N bölüm kaldı" görünmüyordu. Bildirim 70'e alındı; bir sayfa açıkken ekranın üstünde çıkıyor, dokunulan kartı örtmüyor.
- Açılış yolu yaklaşımı: `docs/istisare-11-acilis-yolu.md`, taslaklar `docs/istisare-11/ekran/acilis-yolu-*.jpg` (onay bekliyor).

### v0.99.39 (06/12/2026) · üst şerit hizası (Törehan 06/12)

- Ad, ateşböceği, altın hapları ve ayar düğmesi kiriş tahtasının dikey ortasında: tahta 66 px (kısa ekranda 62), hap 44 + 3 px gölge; önceden üstte 16, altta 3 px boşluk vardı (kısa ekranda gölge tahtadan 1 px taşıyordu). Şimdi üstte 10 ve altta 9 px (kısa ekranda 8 ve 7). Etiket ipleri kirişin altından başladığı için akış kaydırılmadı, yalnız şerit yukarı alındı (`#ekAna .ana-ust { top }`).
- Gruplama: ad solda, paralar ad ile ayar arasında ortada, ayar sağda; sıra aynı. Altın hapı gizliyken ve kilitli (gri) hâlde hiza aynı.
- Market, Koleksiyon, Yarışma, Profil başlıklarında bu sorun yok (bakiye hapı 81 px'lik kirişin üst yarısında, başlık tabelası ipten sarkıyor); dokunulmadı.
- Önce/sonra: `docs/istisare-11/ekran/ust-serit-{once,sonra}-{altinli,altinsiz}-{360,375,390,430}.png`, `…-kilitli-360.png`.

### v0.99.38 (06/12/2026) · açılış kuralı: sıradan Kapışma herkese açık (Törehan 06/12)

- Sıradan Kapışma ve arkadaş odası ilk açılıştan herkese açık (5. bölüm eşiği kalktı); ana ekranda Kapışma etiketi ilk günden. Bölüm eşiği yalnız Ranked'de: **36. bölüm** (Maden'in sonu; Törehan 06/12); açılış kartı ve 30 altın hediye 36'da. Ranked'i önceden açmış kayıt (hediye alınmış ya da ranked maç oynanmış) açık kalır; ilerlemesi olan eski kayıtta hepsi açık (değişmedi).
- **Altın Ranked'den ayrıldı.** Önceden tek eşik vardı: `altinAcik()` = `RANKED_ACILIS` (10), ve bu tek işlev altın toplamayı, altın hapını, Günlük etiketindeki "bugün x/10" sayacını, hediyeyi ve rankı birlikte açıyordu. Şimdi iki işlev: `altinAcik()` 10. bölümden (Günlük Kuyu ile) altın toplamayı ve Günlük sayacını açar; `rankedAcik()` 36'dan Ranked'i, hediyeyi ve rankı. Altın hapı ilk altın kazanılınca görünür; kartında "Ranked 36. bölümü geçince açılır." yazar.
- Ölçüm (`tools/altin-olcum.js`, "Ranked açılışına birikim"): modelde 10 → 36 arası yeni oyuncu ~3 günde 30, ortalama ~2 günde 20, akışla 1 günde 10 altın biriktirir (hediye hariç). Model oyuncuları hızlı ilerler; gerçek oyuncu günde ~9 altınla 10 → 36 arasında kaç gün geçirirse o kadar biriktirir; 100'ü ancak ~11 günden uzun sürerse aşar.
- Açılmamış girişler gizlenmez: gri, soluk, kilitli görünür (Market, Görevler, Günlük, Haftalık, Yarışma sekmesi, Kutu, Ranked); dokununca "N. bölümü geçince açılır". Eşikler aynı. Ana ekran etiketlerinde gri görünüş önceden uygulanmıyordu (daha özgül `filter: none` kuralı), düzeltildi.
- "Yeni: Kapışma!" baloncuğu ilk bölüm geçildikten sonraki ilk gün (oyuncu kontrolü öğrenmişken).
- Yeni oyuncu: ilk 3 bölümü geçmemişse maç kartında tek satır "Sol yarı sola, sağ yarı sağa kanca atar"; parkur öğrenilmiş halka türleriyle (zaten öyleydi); yeni kayıtta bot Acemi'den başlar (önceden Orta).
- Ekran görüntüleri `docs/istisare-11/ekran/acilis-{0,3,5,10,36}-{360,375,390,430}.jpg`, `acilis-36-hediye-360.jpg`, `acilis-0-kapisma-sayfa-360.jpg`, `acilis-0-mac-karti-ipucu-360.jpg`.

### v0.99.37 (06/12/2026) · Görev 3 arayüzü: rank açık, aylık sezon

- Rank bayraksız açık (ranked açılan herkeste); ranked bot gücü artık gizli güçten, maç sonucuna göre uyarlama ranked'de kalktı (sıradanda sürer).
- Kademe rozetleri (7 asılı kalkan, `KuyuIkon.rozet`): ana ekran Kapışma etiketinin köşesi, alt sayfa Ranked düğmesi (rozet, kademe · puan, çubuk), Yarışma şeridi, Profil'de Kapışma kartı (en iyi kademe, maç · galibiyet, görev, geçmiş sezonlar).
- Maç kartında asılı görev etiketi (ikon + metin + "+5"); maç içinde hedef satırında mini görev sayacı (≤14 px), tamamlanınca salınım, tını, titreşim.
- Sonuç kartında rank satırı (çubuk kayar, +25 / −16, "görev +5" pulu ya da "görev olmadı", sezon satırı); kademe atlama anı (rozet iple iner, tabela, konfeti, fanfar; 1,6 sn ya da dokununca); düşme sessiz; Gold'a ilk çıkışta "30 Saniye eklendi" çark kartı.
- Aylık sezon (Törehan 06/12): takvim ayı; sonunda bir alt kademenin eşiği, Diamond ve üstü Platinum eşiği (kural d); gizli güç kalır. Sezon ödülü 5/10/20/35/50/70/100 altın (sezonun en iyisi; tavana sayılmaz; maçsız sezona yok), sezon sonu kartında "Ödülü al".
- Ölçüm: Challenger seyrek (günde 6 maç %60 oyuncu sezonların %36'sında, günde 3 maçta hiç). Ekran görüntüleri `docs/istisare-11/ekran/rank-*.jpg`.

### v0.99.36 (06/12/2026) · Görev 3 mekaniği: rank ve özel görevler (gizli)

- `js/rank.js`: kademeler, puan (+25 / −10…−25 / görev +5), kademe düşme, gizli güç (Elo 1000, K 32), deneme sezonu; saf hesap, 5b'de sunucuya taşınır. `js/kapisma.js` → `GOREVLER`: akış, TAM, hiç boş atma, her kancada n m; eşikler üç banda göre.
- `?rank=1` ile ranked: bot gücü gizli güçten, Gold'dan itibaren üç dilimli çark, maç kartında ve hedef satırında görev, sonuçta geçici rank satırı. Bayraksız ranked değişmedi.
- Ölçüm `node tools/rank-olcum.js`: görev oranları ve rank gidişi `docs/istisare-11-rank.md` §2–§3. Arayüz yaklaşımı aynı belgede §4.

### v0.99.35 (05/12/2026) · Kapışma ve altın menüde

- Ana ekran §1–§6: sağ sütunda Kapışma etiketi (VS + ad + 1v1; rozetler 68 px'e sığmadı, ücret ve kilit alt sayfada), 5. bölümden sonra sıradan, 10'dan sonra ranked ve altın hapı; eski kayıtlara bir kez 30 altın hediye.
- Adım C §3–§11: mod seçimi, rakip aranıyor, çark, maç kartı, 3·2·1, üst panel, ray, silik siluet, maçtan çık = yenilgi, sonuç kartı, rövanş; ranked giriş 10, kazanan 17, beraberlikte iade.
- Sıra: Görev 3 → 5a → Paket 1 → Görev 4 → 5b. Ekran görüntüleri `docs/istisare-11/ekran/`.

### v0.99.34 (05/12/2026) · altın ayarı ve kademeli su

- **Günlük bitiş altını:** Günlük Kuyu'yu 500 m bitirene günde bir kez +2 (`ALTIN.gunlukBitis`, `altinBitisIdler`; tavana dahil, aynı gün ikinci bitiş vermez). Hikâye olasılığı 0,35 → 0,25.
- **Ölçüm** (`node tools/altin-olcum.js`; tipik gün artık önce 3 Günlük, sonra 10 dk Hikâye):

| Model | Hikâye + Günlük | yalnız Günlük | yalnız Hikâye | çok geride |
|---|---|---|---|---|
| yeni | 8,4 (H 0,9 · G 7,6) · tavan 9/14 gün | 7,6 | 2,2 | 0 |
| ortalama | 8,9 (H 1,4 · G 7,5) · tavan 7/14 | 7,5 | 2,9 | 0 |
| akışla oynayan | 9,5 (H 0,5 · G 9,0) · tavan 12/14 | 9,0 | 3,0 | 0 |

  - Günlük önce oynanınca tavanın çoğu Günlük'ten dolar, Hikâye'ye ~1–2 kalır; yalnız Hikâye oynayan ~3 alır (hedef ~3).
  - Ranked (gelir 8,9): %50 kazanan günde ~6,0 maç (bakiye ~23'te dengede), %60 ~11 maç, %70 sınırda; yalnız Günlük gelirle %50 ~5,3 maç.
- **Sudan Kaç su takvimi kademeye göre** (`AYAR.su.takvim`, [başlangıç uzaklığı, ilk hız birim/sn, kaç sn'de iki kat]; `Mac` `suKademe` alır, verilmezse bot kademesi; iki tarafa aynı su, yalnız sim zamanına bağlı):

| Kademe | Takvim | Eşit güçte süre (20 maç) | su–oyuncu 4. / 8. sn |
|---|---|---|---|
| Acemi | 60 / 90 / 16 | 39,1 sn (bir maç 2,3 sn: ilk kanca kaçtı) · 9-11 | 36 / 53 m |
| Orta | 60 / 120 / 16 | 35,5 sn (31–40) · 7-12, 1 ber. | 35 / 62 m |
| İyi | 100 / 280 / 20 | 42,9 sn (38–47) · 9-11 | 89 / 149 m |
| Usta | 100 / 600 / 40 | 41,4 sn (38–44) · 12-8 | 83 / 124 m |
| Efsane | 100 / 720 / 60 | 42,4 sn (35–45) · 11-9 | 62 / 85 m |

  - Akışla oynayan kademeler ~40 m/sn tırmanıyor; su 8. saniyede ekranın (~38 m) içine girerse maç 30 sn'den önce bitiyor. Bu yüzden üst kademelerde ilk 8 sn'deki uzaklık 85–150 m (önce 250–330 m); su baştan hızlı (Efsane'de 36 m/sn) ve yavaş katlanıyor, baskı "su hep arkanda yetişiyor" biçiminde.
  - Ölçüm aracında karışık eşleşmede takvim iki tarafın ortalaması: güç farkı büyükse maç çok kısa (İyi > Orta 7 sn, Efsane > Orta 2 sn); canlıda eşleşme yakın güçte olacağı için beklenen durum. Tek taraf her kademeye 0-20, spam İyi'ye 0-20.

### v0.99.33 (05/12/2026) · Görev 2 mekaniği ve Görev 1 ekleri

- **Altın** (`ekonomi.js` → `ALTIN`, `altinOlasilik`, `altinTasir`, `altinOde`, `altinGiris`, `altinSonuc`, `altinHediye`; oyunda `game.js` → `altinDurum`, yalnız `?altin=1`):
  - Ateşböceğinin kimliği yeri (`altinId`); sonsuz kuyu eski ateşböceklerini diziden attığı için sıra kullanılmaz. Taşıyıp taşımadığı `özet(altin|kaynak|gün|yer) < olasılık`: üreticinin rastgele sayısına dokunmaz (üretici çıktısı 697 tanımda aynı; ölçümler birebir).
  - Günlük Kuyu ana kaynak: her ateşböceği altın taşır (olasılık 1). Bir koşu yalnız ~2–4 ateşböceği aldığı ve aynı gün alınan bir daha çıkmadığı için Günlük tek başına günde ~6 verir; olasılık 1'den yükseğe çıkamadığından "~6–7'si Günlük'ten" hedefine tam varmıyor (aşağıda öneri).
  - Hikâye: sıradaki bölümde 0,35, geride uzaklıkla azalır, 30 bölüm geride 0. Zincir ve kraliçe ateşböceği taşımaz.
  - Tavan 10/gün; ranked giriş 10, kazanan 17, hediye 30.
- **Ölçüm** (`node tools/altin-olcum.js`, 14 gün, tipik gün 10 dk Hikâye + 3 Günlük):

| Model | Hikâye + Günlük | yalnız Günlük | çok geride (sıradaki 100, oynadığı 60–69) |
|---|---|---|---|
| yeni | 8,0 (H 3,0 · G 5,0) · tavan 7/14 gün | 6,2 | 0 |
| ortalama | 8,2 (H 4,1 · G 4,1) · tavan 6/14 | 5,7 | 0 |
| akışla oynayan | 8,8 (H 3,9 · G 4,9) · tavan 9/14 | 7,8 | 0 |

  - Kasma: aynı gün aynı bölüm 8 kez (olasılık 1) → ilk geçişte 1, sonrakilerde 0; 30+ bölüm geride 20 geçiş → 0.
  - Ranked (giriş 10, kazanan 17; maç başına beklenen 17 × oran − 10: %50 → −1,5, başa baş %59): günlük gelir 8,2 ile %50 kazanan günde ~5,9 maç (bakiye ~20'de dengede), %60 ~11 maç (günde 12 maç sınırında birikir), %70 sınırda ve hızla birikir. Yalnız Günlük gelirle (5,7) %50 kazanan ~4,2 maç.
- **Parlak zincir:** görünen bütün metinlerde ve belgelerde "altın zincir" → "parlak zincir" (EN "shining chain"); iç adlar (`zincir`, `ZINCIR_*`) aynı.
- **Sudan Kaç suyu** (Törehan 05/12: baskı ilk ~8 sn'de, en üst kademe 50 sn'yi geçmesin): `AYAR.su` 260 / 45 / 8 → 100 / 130 / 10 (başlangıç uzaklığı, ilk hız birim/sn, kaç sn'de iki kat).

| Bot | süre önce → sonra | su–oyuncu 4. sn | 8. sn |
|---|---|---|---|
| Acemi | 33,2 → 16,5 sn | 53 → 31 m | 78 → 33 m |
| Orta | 35,1 → 20,1 | 57 → 35 m | 100 → 55 m |
| İyi | 47,7 → 38,5 | 134 → 112 m | 246 → 201 m |
| Usta | 53,4 → 45,4 | 176 → 154 m | 334 → 289 m |
| Efsane | 54,7 → 46,5 (en çok 46,8) | 172 → 150 m | 334 → 289 m |

  - Temkinli oynayan (Acemi, Orta) ile akışla oynayan arasında tırmanma hızı ~2,5 kat; bu yüzden "8. saniyede baskı" ve "üst kademe ≤ 50 sn" birlikte istenince orta oyuncunun maçı ~20 sn'ye iner. Orta ~25 sn isteniyorsa 100 / 110 / 9 (Orta 21,7, Efsane 45,0) ya da 100 / 120 / 12 (Orta 26,5, Efsane 57,5: 50'yi aşar).
  - `node tools/kapisma-olcum.js 20 su`: eşit kademeler yakın (10-10, 10-10, 11-9, 12-8, 11-9); üst kademe her eşleşmede 20-0 (Orta > Acemi 17-3); spam İyi'ye 0-20. Tek taraf Acemi'ye 1-19 (önce 0-20): Acemi botu bir tohumda ilk kancayı kaçırıp 2,4 sn'de düşüyor; başlangıç uzaklığı 160 ya da 200 olsa da aynı (suyun yakınlığından değil). Tek taraf her maçta ~7 sn'de söner.
- **Öğrenilmiş halka türleri:** `OGRENME` = hız 10, kor 20, yay 22, rüzgâr kapısı 25, sarkaç 28, geçit 37, fırlatma yolu 41, çark 50, akıntı 69 (`docs/kisa-bolumler-plan.md` öğretme bölümleri). Kapalı tür sade halka kalır (yay, sarkaç, hız) ya da konmaz (kapı, geçit, fırlatma yolu); rastgele sayı aynı, hepsi açıkken parkur birebir eskisi (38/38 tohum). 5. bölümdeki oyuncunun parkuru yalnız sade halkalardan.
- **Ranked çarkı:** iki dilim (Yarış, Sudan Kaç); `&cark=3` üç dilimli deneme. Görev 3'te Gold kademesinden itibaren üç dilim.
- **Belge:** canlı eşleşme Görev 5 (Görev 4 aylık pass) olarak düzeltildi.

### v0.99.31 (05/12/2026) · Görev 1 Adım B: mekanik çekirdek

- **Kod:** `js/kapisma.js` (DOM bilmez, Node'da da çalışır): `parkur(mod, tohum, acik)`, `Taraf` (bir tarafın sim'i ve mod kuralları), `Bot` (güç kademeleri Acemi, Orta (temkinli), İyi, Usta, Efsane (akış); hata ve tepki gecikmesi), `BotKaynagi` (rakip kaynağı arayüzü: `baslat`, `adim`, `durum`, `yapay`, `ad`; Görev 5'te ağ kaynağı aynısını sağlar), `Mac` (iki taraf aynı sim zamanında; `bas`/`birak` dokunuş günlüğüne yazar; `karar` mod kuralı), `cark(tohum)`, `HAVUZ` (botla elenmiş tohumlar).
- **Üretici:** `gen.createEndless(..., { kapisma: true })` ateşböceği, zincir ve güç koymaz; yan yol halkaları sade halka olur. Rastgele sayı çağrıları aynı; kapalıyken çıktı birebir aynı (Günlük, Haftalık, kısa bölümler ve ikinci yolculuk: 697 tanımın özeti öncekiyle aynı).
- **Motor:** `integrate` hız tavanını `def.maxV`'den alabilir (yalnız 30 Saniye'de 2600; diğer her yerde `CFG.MAXV` 1150).
- **Modlar (ayarlar `AYAR`):**
  - Yarış: 500 m (Günlük'ün bitişi gibi), su yok. Düşüş: tutunulan en yüksek yerin 520 birim altı → 1 sn sonra son tutunulan halkaya dönüş (sim zamanı akar, hata zaman kaybettirir). Motor güvenli halkayı yalnız izleyen suda tuttuğu için `Taraf` kendisi tutar.
  - 30 Saniye: sınırsız kuyu, tam 30 sn; yalnız yukarı anlık hız; beraberlikte yüksekte olan.
  - Sudan Kaç: iki tarafa aynı su; yüksekliği yalnız sim zamanına bağlı (`Taraf.suAdim`): 1 sn sonra 45 birim/sn'den başlar, her 8 sn'de ikiye katlanır. Maç başında başlar (ilk kancayı beklemez). Sonsuz modun "su çok geride kalmasın" yaklaştırması uygulanmaz.
- **Parkur:** öğrenilmemiş türler kapalı (kor 20., çark 50., akıntı 69. bölüm); yay, sarkaç, geçit, kapı, dal Günlük'teki gibi her zaman var (Günlük de bunları açık tutuyor).
- **Oyunda:** menüde yok; `?kapisma=yaris|otuz|su|cark&bot=0–4&tohum=N` (`cark`: ranked gibi mod tohumdan). Rakip silik daire + ince ip; ekran dışındaysa kenarda ok ve metre farkı (mini yazı). Efekt, ses, titreşim yok. Maç tanıtım kartıyla durmaz, istatistik ve ölçüm yazılmaz, ödül yok. Üst panelde mod ölçüsü ve "Rakip: Orta · yapay"; sonuç kartı ve Rövanş (deneme hâli; asıl arayüz Adım C onayından sonra).
- **Ölçüm** (`node tools/kapisma-olcum.js 20`, oyundaki gibi havuz tohumlarıyla):

| Eşleşme | Yarış | 30 Saniye | Sudan Kaç |
|---|---|---|---|
| Acemi = Acemi | 10-10 · 39,2 sn | 12-8 · hız 1680 | 11-9 · 33,2 sn |
| Orta = Orta | 9-11 · 35,0 sn · kaybeden ~2,0 sn geride | 13-7 · 1673 | 6-12 (2 ber.) · 35,5 sn |
| İyi = İyi | 9-11 · 14,7 sn | 5-15 · 2378 | 7-13 · 47,8 sn |
| Usta = Usta | 11-9 · 11,5 sn | 14-6 · 2665 | 11-9 · 53,3 sn |
| Efsane = Efsane | 11-9 · 11,2 sn | 10-10 · 2768 | 9-11 · 54,7 sn |
| Orta > Acemi | 18-2 | 12-8 | 18-2 |
| İyi > Orta | 20-0 | 20-0 | 20-0 |
| Usta > İyi | 20-0 | 17-3 | 20-0 |
| Efsane > Usta | 17-3 | 18-2 | 20-0 |
| Spam – İyi | 1-19 | 2-18 | 0-20 |
| Spam – Acemi | 20-0 | 16-4 | 18-2 |
| Tek taraf – Acemi / Orta / İyi | 0 / 0 / 0 | **10 / 11 / 1** (20'de) | 0 / 0 / 0 |

- **30 Saniye bulgusu (Fable'a soruldu):** en yüksek hız kademe arasında akış botlarında ayrışıyor (İyi 2378, Usta 2665, Efsane 2768; üst kademe 17-3, 18-2 kazanıyor), temkinli botlarda ayrışmıyor (Acemi 1680, Orta 1673; 12-8). Akış botlarında en yüksek hızın %70–90'ı bir hız halkasından sonraki 0,6 sn içinde: tek bir hız halkası sonucu büyük ölçüde belirliyor. Serbest uçuşta hız tavana (2600) dayanıyor. Tek tarafa basan temkinli oyuncuyu yarı yarıya yeniyor (ip çekme ve sallanmanın anlık hızı, dikkatli oynayanınkinden düşük değil); ölçülen pencereler (0,25–5 sn ortalama, yalnız serbest uçuş, yalnız yeni yükseklik, yalnız itişten sonra) bunu değiştirmedi. Seçenekler raporda.
- **Mevcut ölçümler** (bot, nişan, oyuncu, spam, hata 6, geri 16, hikaye-olcum, hikaye-denge, denge, ekonomi-olcum, sarkit-test, zincir-olcum ve altı birim testi): önceki sürümle birebir aynı çıktı.
