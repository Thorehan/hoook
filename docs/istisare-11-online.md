# İstişare 11 · Online 1v1 "Kapışma" (05/12/2026)

> Kararlar Törehan'ın (05/12/2026); görevler Fable istişare sohbetinden ("Hook oyunu online sistem değerlendirmesi" oturumu) gelir. Bu oturum (Hoook! geliştirme) uygular. Belirsizlik ve karar gereken noktalar Fable'a yazılır; Törehan'a Fable sorar.

## Törehan'ın kesin kararları

1. **1v1, saf paralel:** iki oyuncu aynı kuyuda tırmanır, birbirine dokunamaz, çarpışma yok.
2. **Rakip soluk görünür:** "aşırı dikkat çekici olmamalı, tamamen görmek dikkati bozabilir". Silik siluet, ince ip; rakibin efekti, sesi, titreşimi yok.
3. **Hedef canlı eşleşme;** şimdilik test için rakip **bot**. Canlı eşleşme sonraki aşama (Görev 4).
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
- Paket 1 (yüzen halka) için karar yok, başlanmaz.

## Görevler ve sıra

| Görev | Kapsam | Durum |
|---|---|---|
| **1** | Üç modu bota karşı oynanır hâle getirmek (mekanik çekirdek, menüde görünmez, adres parametresiyle) ve arayüz yaklaşımı | sürüyor |
| 2 | Altın (İngilizce coin) parası ve ranked giriş ekonomisi; "altın zincir" mekaniğinin adı değişecek | bekliyor |
| 3 | Rank kademeleri, puan dengesi, maç içi özel görevler | bekliyor |
| 4 | Canlı eşleşme (Durable Objects, sunucu doğrulaması) | bekliyor |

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

(Görev 1 ilerledikçe sürüm sürüm eklenir.)
