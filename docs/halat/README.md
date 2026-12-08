# Görev 10 · "Rakip aranıyor" halatı (v0.99.68, 08/12/2026)

Törehan: "rakip aranmada halat görünümü kötü, halatın bir kısmından itibaren burkulmuş olarak sallanıyor."

## Neden
Askı iki ayrı parçadan çiziliyordu:
1. Üstte 28 px'lik sabit CSS ipi (`<i class="kp-ip">`, 3 px, hep dik),
2. Altında 120×120 tuval (`kpCira`): ip tuvalin tepesinden başlayıp Çıra ile ±0,32 rad sallanıyordu.

Salınımda tuvaldeki ip açılanırken üstteki CSS ipi dik kaldığı için birleşim yerinde (askının 26–28 px altında) halat kırık/katlanmış görünüyordu. İki parçanın kalınlığı (3 / 2,5 px) ve gölgesi de farklıydı. Çıra ayrıca ipin ucunun hep 14 px dik altına çiziliyordu; uçlarda ipin doğrultusundan kayıyordu. Tuval cihaz piksel oranında çizilmediği için ip telefonda bulanık/tırtıklı görünüyordu.

## Ne değişti
- İki ekranda CSS ipi kalktı; tuval (`.kp-cira-ip`, 160×146) onun yerini de kaplıyor: 28 − 2 + 120 = 146 px, düzen birebir aynı (tabela ve Vazgeç aynı yerde).
- `game.js` → `askiCiraCiz`: halat askı noktasından uca tek doğru parça (3 px, aynı renk ve gölge), Çıra halatın ucunda onunla birlikte döner. Salınım süresi aynı (sin(2,4·t)), açı ±0,26 rad (halat uzadığı için Çıra'nın yana kayması eskisi kadar kalsın diye). Tuval cihaz piksel oranında (en çok 3×). Büyüme/zoom yok.
- Hareket azaltma açıkken halat dik ve durgun (eskisi gibi).

## Etkilenen ekranlar
- Kapışma "Rakip aranıyor" (`game.js` → `kapPerde('ara')`, `kapCiraSal`).
- Arkadaş odası "Oda kuruluyor…" / "Odaya katılıyor…" (`arkadas.js` → `yukleniyor`, `salinanCira`): aynı yapıydı, aynı hata vardı, birlikte düzeldi.
- Değişmeyenler: oda bekleme kartındaki boş koltuk (`odaBosC`, üstünde sabit ip yok, kırık yoktu), maç kartı, geri sayım tabelası, görev etiketi, rank atlama, çark, oda kodu tabelası: bunlar askıyı tümüyle (ip + tabela birlikte, `transform-origin: 50% 0`) döndürür ya da hiç döndürmez; kod ve CSS'lerine dokunulmadı.

## Görüntüler
`once-{sol,orta,sag}-{360,375,390,430}.jpg` (eski), `sonra-{sol,orta,sag}-{360,375,390,430}.jpg` (yeni), `oda-sonra-{sol,sag}-375.jpg`. Sol/sağ salınımın iki ucu, orta dinlenme anı.
