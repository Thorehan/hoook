# İstişare 11 · Görev 3: rank ve özel görevler

> Durum (06/12/2026): **mekanik v0.99.36'da, gizli** (`?rank=1`; deneme sezonu, cihaz kaydında `save.rank`). **Arayüz yaklaşımı onay bekliyor** (§4). Onaya dek rank menüde görünmez; bugünkü ranked (bot gücü maç sonucuna göre uyarlanır, çark iki dilim) aynen sürer.
> Kaynak: Fable'ın Görev 3 brifi (05/12) ve Törehan'ın onaylı rakamları (`docs/istisare-11-online.md`).

## 1 · Mekanik (uygulandı, `js/rank.js` + `js/kapisma.js` → `GOREVLER`)

| | Değer | Kaynak |
|---|---|---|
| Kademeler ve eşikler | Bronze 0 · Silver 300 · Gold 600 · Platinum 1000 · Diamond 1400 · Master 1900 · Challenger 2500 | kademeler onaylı, eşikler varsayılan |
| Galibiyet | +25 | onaylı |
| Özel görev | +5 (kazanan da kaybeden de; maçtan çıkan almaz) | onaylı / varsayılan |
| Yenilgi | Bronze −10 · Silver −13 · Gold −16 · Platinum −20 · Diamond, Master, Challenger −25; puan 0'ın altına inmez | uçlar onaylı, ara değerler varsayılan |
| Kademe düşme | puan eşiğin altına inerse (Bronze hariç) | varsayılan |
| Beraberlik | rank ve güç değişmez; görev yapıldıysa +5; giriş altını iade | varsayılan |
| Gizli güç | Elo, başlangıç 1000, K 32; yalnız galibiyet/yenilgi girer | onaylı / varsayılan |
| Bot seçimi | gizli güce en yakın bot (Acemi 800 · Orta 950 · İyi 1100 · Usta 1250 · Efsane 1400); Sudan Kaç suyu bot kademesinden | varsayılan |
| Çark | Bronze, Silver iki dilim (Yarış, Sudan Kaç); Gold'dan itibaren üç dilim (30 Saniye girer) | onaylı |
| Sezon | `deneme` (bot dönemi); genel eşleşme açılınca (5b) yeni sezon, puanlar sıfırdan | onaylı / sıfırlama anı açık |
| Kayıt | `save.rank = { sezon, puan, guc, mac, galip, yenik, ber, gorev, enIyi }`; `js/rank.js` saf hesap (DOM ve zaman yok), 5b'de Worker'da aynı dosya çalışır | varsayılan |

Özel görev yalnız ranked'de; sıradan kapışmada rank ve görev yok. Haftalık Kuyu'nun "lig"i ayrı kalır; Kapışma'da "rank" denir. Kademe adları iki dilde İngilizce.

## 2 · Özel görev havuzu

Maç başına tek görev, iki oyuncuya aynı; mod ve tohumla seçilir (`KAP.gorevSec(mod, tohum, bant)`; ileride sunucu). Eşik bantlara göre: **bant 0** Bronze–Silver, **bant 1** Gold–Platinum, **bant 2** Diamond ve üstü (canlıda iki oyuncudan düşük olanın bandı). Maç kazanan varınca biter; görev o ana dek yapılanla ölçülür, kaybeden için de geçerlidir.

Tamamlama oranı (`node tools/rank-olcum.js 16`; bandın temsilci botları eşit güçte, iki taraf sayılır: bant 0 Acemi + Orta, bant 1 İyi, bant 2 Usta + Efsane; hedef ~%30–50):

| Mod | Görev | Bant 0 | Bant 1 | Bant 2 |
|---|---|---|---|---|
| Yarış | akış | x4 · %48 | x30 · %41 | x43 · %42 |
| Yarış | TAM bırakış | — | 23 · %34 | 20 · %58 |
| Yarış | hiç boş atma | %55 | %59 | — |
| Yarış | her kancada n m | 10,5 · %23 | 13 · %50 | 13 · %50 |
| 30 Saniye | akış | x4 · %42 | x40 · %50 | x115 · %39 |
| 30 Saniye | TAM bırakış | — | 45 · %47 | 45 · %50 |
| 30 Saniye | hiç boş atma | %61 | %44 | %47 |
| Sudan Kaç | akış | x4 · %47 | x50 · %53 | x150 · %59 |
| Sudan Kaç | TAM bırakış | — | 62 · %53 | 60 · %50 |
| Sudan Kaç | hiç boş atma | %52 | %19 | %50 |
| Sudan Kaç | her kancada n m | 10,5 · %36 | 13 · %38 | 13 · %42 |

Ortalama %46; hiçbiri kendiliğinden (≥%90) ya da imkânsız (≤%5) değil. Seçim sıklığı (havuz tohumları × 3 bant): akış 175, hiç boş atma 143, az kanca 138, TAM 120.

- **Elenenler:** "hiç düşmeden" (botların ~%95'i hiç düşmüyor, kendiliğinden olur); yükseklik ya da hız hedefi (kazanmakla aynı şey, ek karar getirmiyor); Yarış bant 2'de "hiç boş atma" (%79).
- **TAM bırakış** bant 0'da yok: temkinli oynayan (Acemi, Orta) botlar TAM yapmıyor; insan oyuncu yapabilir ama ölçemediğimiz bir şeyi eşiğe bağlamadım. Canlı veriyle açılabilir.
- **Az kanca** (Törehan'ın örneği) "her kancada n metre" biçiminde: kaybeden tepeye varmadığı için "en az kancayla tepeye" ölçülemiyordu; metre/kanca oranı iki taraf için de ölçülür. 30 Saniye'de yok (hız modunda anlamsız).

## 3 · Rank gidişi

Günde 6 maç, görev oranı %40, beraberlik yok, 400 koşu; kademeye ilk varış günü (medyan) ve o gündeki kademe:

| Kazanma | Silver | Gold | Platinum | Diamond | Master | Challenger | 7. gün | 14. gün | 30. gün | 60. gün | 120. gün |
|---|---|---|---|---|---|---|---|---|---|---|---|
| %45 | 6 | 14 | 28 | 53 | >120 | >120 | Silver | Silver | Platinum | Platinum | Diamond |
| %50 | 5 | 11 | 21 | 35 | 69 | 119 | Silver | Gold | Platinum | Diamond | Master |
| %55 | 5 | 10 | 18 | 27 | 44 | 66 | Silver | Gold | Diamond | Master | Challenger |
| %60 | 4 | 8 | 15 | 22 | 33 | 47 | Silver | Gold | Diamond | Challenger | Challenger |

Maç başına beklenen puan (kazanma %45 / 50 / 55 / 60): Bronze 7,8 / 9,5 / 11,3 / 13,0 · Silver 6,1 / 8,0 / 9,9 / 11,8 · Gold 4,4 / 6,5 / 8,6 / 10,6 · Platinum 2,3 / 4,5 / 6,8 / 9,0 · Diamond ve üstü −0,5 / 2,0 / 4,5 / 7,0.

- %50 kazanan oyuncu (Elo eşleşmesinde beklenen) ~2 haftada Gold, ~5 haftada Diamond, ~4 ayda Challenger. %45 kazanan Diamond'da durur (beklenen puan −0,5/maç); %60 kazanan ~7 haftada Challenger.
- Bot döneminde gizli güç rakibi seçtiği için kazanma oranı zamanla %50'ye yaklaşır; tablo sabit oranla hesaplandı (brifteki gibi).

## 4 · Arayüz yaklaşımı (ONAY BEKLİYOR)

Askıda Menü dili; büyüme/yakınlaşma yok, salınım ve kayma var; dokunma ≥44 px; tırmanırken büyük yazı yok; 360×640, 375×667, 390×844, 430×932.

### 4.1 Rank rozeti
- Kademe başına asılı küçük kalkan (rozet): Bronze kahve-turuncu, Silver gri-mavi, Gold sarı (altın paradan ayrı: sikke yuvarlak, rozet köşeli kalkan, üstünde "G" değil kademe adı), Platinum turkuaz, Diamond mavi elmas kesik, Master mor, Challenger kırmızı-altın taçlı. Tek SVG şablonu, renk ve süs değişir (`js/ikon.js`).
- Rozetin altında ince ilerleme çubuğu: kademe içi puan (ör. "Gold · 640 / 1000"). Challenger'da çubuk yerine toplam puan.

### 4.2 Kapışma girişleri
- **Ana ekran Kapışma etiketi:** değişmez (yer yok); ranked açıksa etiketin köşesinde küçük kademe rozeti (16 px, yalnız şekil).
- **Alt sayfa (Ranked düğmesi):** düğmenin solunda rozet, altında "Gold · 640" ve ilerleme çubuğu; sayfanın altında küçük "Deneme sezonu · canlı eşleşmede sıfırlanır" notu.
- **Yarışma sekmesindeki Kapışma şeridi:** Sıradan | Ranked düğmeleri aynı; Ranked düğmesine rozet + kademe adı; şeridin altında ince ilerleme çubuğu ve "Deneme sezonu" etiketi.
- **Profil:** rekor duvarının yanına "Kapışma" kartı: rozet, kademe, puan, en iyi kademe, maç / galibiyet, tamamlanan görev sayısı. Gizli güç hiç gösterilmez.

### 4.3 Maç kartı ve maç içi
- Maç kartında modun altında asılı küçük **görev etiketi**: görev ikonu (akış / TAM / kanca / nişangâh) + metin ("x30 akış") + "+5". Sıradanda yok.
- Maç içinde üst paneldeki hedef satırında **görev rozeti** (mini, ≤14 px): ikon + ilerleme ("12/30"; "hiç boş atma" ve "her kancada" için yalnız ikon, bozulunca soluklaşır). Tamamlanınca rozet kısa sallanır, tek tını, kısa titreşim; yazı çıkmaz.
- Bugünkü geçici görünüş (yalnız `?rank=1`): maç kartında kesik çizgili sade kutu, hedef satırında düz metin; onaydan sonra yerini bu tasarım alır.

### 4.4 Sonuç kartı
- Altın satırının altında **rank satırı**: rozet + "Gold 640" + ilerleme çubuğu; çubuk eski puandan yenisine kayar (0,6 sn), yanında "+25" ve görev yapıldıysa ayrı küçük "görev +5" pulu (kanca ikonuyla). Yenilgide çubuk geri kayar, "−16". Beraberlikte "rank değişmedi".
- **Kademe atlama anı:** çubuk dolunca rozet kancadan düşüp yenisi asılır (iple iner, sallanır), "Gold!" tabelası, kısa fanfar ve konfeti; kart üstünde 1,5 sn, dokununca geçer. Büyüme yok.
- **Kademe düşme anı:** sessiz; rozet bir alttakiyle yer değiştirir, "Silver'a düştün" küçük satır. Ceza hissi abartılmaz.
- **Üç dilimli çarkın açılma anı:** Gold'a ilk çıkışta atlama anından sonra küçük kart: "Ranked çarkına 30 Saniye eklendi" + üç dilimli çark çizimi; bir kez gösterilir (`save.rank.cark3Gordu`).

### 4.5 Durumlar
- Ranked kilitli (10. bölümden önce): rozet yerine kilit; rank yok.
- İlk ranked maçından önce: "Bronze · 0" ve boş çubuk, "İlk maçını oyna" alt yazısı.
- Sezon sıfırlanınca (5b): bir kez "Deneme sezonu bitti: en iyi kademen Gold" kartı; Profil'de geçmiş sezon rozeti (küçük, soluk).
- Görev tamamlanamadı: sonuçta görev pulu soluk, çizgili ("görev olmadı").

### 4.6 Ekran boyutları
- 360×640: alt sayfada rozet 28 px, ilerleme çubuğu düğme içinde; sonuç kartında rank satırı tek satır (rozet + puan + değişim), çubuk altta.
- 430×932: rozetler 36 px; Profil kartı iki sütun.

## 5 · Riskler

- Botlarla ayarlanan görev eşikleri insan oyuncuda farklı çıkabilir (botlar ya hiç akış yapmıyor ya çok yapıyor; insan ortada). Canlı veriyle (ölçüm olayı) yeniden ayarlanmalı.
- Bot döneminde rank kolay yükselebilir (Elo bot seçiyor ama bot gücü 5 kademe; Efsane'yi yenen oyuncu için daha güçlü bot yok). Deneme sezonu sıfırlandığı için zararsız.
- `save.rank` cihazda: hile mümkün; 5b'de sunucuya taşınınca kapanır.
- "Gold" kademesi ile altın para karışabilir: rozet şekli (kalkan) ve renk tonu ayrı tutulmalı.
