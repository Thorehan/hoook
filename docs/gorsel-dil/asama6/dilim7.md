# Aşama 6 · Fener ışığı (C) · Dilim 7: açılış, dil seçimi, giriş, tanıtım, bildirimler (Görev 48, v0.99.122)

Son dilim: oyuncunun ilk gördüğü ekranlar. Öntanımlı görünüş **değişmedi**: hepsi `?cila=1` arkasında (`css/cila.css` → "Dilim 7", her kural `html.cila` altında). Metin, akış, süreler ve dokunma alanları aynı; yeni metin, dosya ya da ses yok.

## 1. Yöntem

- **Açılış:** koyu zemin, ışık kaynağı Funday logosunun güneşi. Logo aynı dosya; artık büyüyerek değil solarak gelir ve lacivert zemini sıcak ışığın üstünde disk gibi durmaz (`mix-blend-mode: lighten`). Yükleme çubuğu burgulu ip ve kanca yerine ışıklı ray.
- **Dil seçimi ve giriş:** aynı kart kalıbı (koyu mat, 1 px sıcak çizgi, 2 px taban). Tek ışıklı seçim: seçili dil, "Misafir olarak oyna". Diğer dil, Google ve Apple ikincil. Ad kutusu çukur, odakta amber halka. Tuğla duvar, ip, çivi, eğik krem başlık yok.
- **Tanıtım:** tahta tabela yok; "Hoook!" harfleri krem, halkalar bakır, ışık son halkanın ipindeki korda. Sahnede duvar koyulaştı, yukarıdan gelen ışık fenerin sıcak renginde (`screens.js` → `drawScene`, yalnız `CILA` ve tanıtımda). Önsöz ve zamanlama aynı.
- **Bildirimler:** kapalı deneme notu koyu kart ve ikincil "Tamam"; pilotun yıldız kapısı çukur panel ve amber başlık; sonuç kartındaki pilot satırı çukur kutu; üst paneldeki "deneme: ilk bölge pilotu" işareti koyu hap.
- **Yatay ve çok kısa ekran (yükseklik ≤480 px, yalnız açık hâl):** logo küçülür, içerik üstten kesilmez. Kapalı hâlde yatayda logo çubuğu ekranın dışına itiyordu; v0.99.124'te düzeldi (aşağıda, beşinci istisna).
- Kurallar: hareket yalnız solma ve kısa kayma; `:hover` yalnız `@media (hover: hover)` içinde; hareket azaltmada animasyon yok.

## 2. Denetim (anahtar açık)

Dilim 6 ile aynı yöntem (başsız Chrome, temiz geçici profil, dış adresler engelli). **12 sahne:** açılış, dil (ilk giriş), dil (Ayarlar'dan, "Geri" ile), giriş boş ve odakta, giriş dolu, deneme notu, "sunar", önsöz, tabela, pilot kapısı, pilot işareti, pilot sonuç satırı.

| Çekim | Boylar | 44 px altı | Kesik/taşan | JS hatası |
|---|---|---|---|---|
| TR | 360×640, 390×844, 412×915, yatay 844×390 | 0 | 0 | 0 |
| EN | 360×640, 412×915 | 0 | 0 | 0 |
| Büyük yazı TR / EN | 360×640 | 0 | 0 | 0 |
| Hareket azaltma | 390×844 | 0 | 0 | 0 |

Odak halkaları: girişte dört öğe, dil ekranında üç öğe, hepsi 2 px amber.

**Kontrast:** ekrandaki piksellerden; 4,5 altı yazı yok. Tanıtımdaki imza yatayda 4,17 idi, rengi açıldı. İki bulgu ölçümün yan etkisi: "sunar" yazısı solarken ölçülen kare ve yatayda sonuç kartının yapışkan düğmeleri arkasında kalan pilot satırı (kaydırınca görünür). "Başlamak için dokun" nefes alırken saydamlaşır, en az %70 görünür.

## 3. Piksel kanıtı (anahtar kapalı)

v0.99.121 ile yeni sürüm, `?cila=0`, animasyonlar son hâlde, tuvaller gizli: 11 sahne, 390×844 ve 360×640, **20/20 ekranda fark 0**. Tanıtım tuvali kapalıyken aynı çizim komutlarını çalıştırır (yeni renkler yalnız `cT` koşulunda). Bu sürümde bilinçli istisna sayısı üçte kaldı.

**v0.99.124'te iki istisna daha (Fable kararı, 21/12):** (4) Bugün'de günlük girişin "alındı" tiki satırda esneyip elips oluyordu (140×36), artık 36×36 daire (`arayuz.css` → `.giris-satir .g-alindi`). (5) Açılışta ekran yüksekliği 480 px ve altındaysa logo küçülür (`ekranlar.css`); 844×390, 667×375, 640×360 ve 932×430'da çubuk, yazı ve sürüm çakışmadan sığar. Dikey boylarda açılış aynı.

**v0.99.125'te bir istisna daha (Fable kararı, 21/12):** (6) Girişte ekran yüksekliği 480 px ve altındaysa logo 104 px'e küçülür, içerik üstten başlar ve kayar (`arayuz.css` → `#ekGiris`). Önce logonun üst 82–117 px'i kesikti ve kaydırınca da görünmüyordu. Kutu ve düğme boyları aynı; dört yatay boy, TR ve EN, kapalı ve açık denendi. Bu ekranın yatayı dışında fark yok (dikey 25 sahne × 2 boy: 50/50 aynı).

**v0.99.126'da bir istisna daha (Fable Görev 49, 21/12):** (7) Dil seçiminde (`#ekDil`) aynı kural: yükseklik 480 px ve altındaysa logo 104 px, içerik üstten başlar ve kayar. Önce logo kutusu üstten 2–37 px, Ayarlar'dan açılınca (Geri düğmesiyle) 40–75 px taşıyordu. Kural yalnız kapalı görünüşte; dört yatay boy, Geri'li ve Geri'siz denendi. Dikey boylar ve açık görünüş piksel piksel aynı.

## 4. Kare süresi (tanıtım, ilk 4,5 sn; ortanca / p95 / 34 ms üstü; tek ölçüm)

| CPU | kapalı | açık |
|---|---|---|
| 1× | 8,3 / 8,5 / 3 | 8,3 / 8,5 / 1 |
| 6× | 16,6 / 33,4 / 8 | 8,4 / 16,7 / 0 |

## 5. Testler

34 betikten 33'ü ilk koşuda 0 döndü; nisan, oyuncu, spam, bot ve oda-test çıktıları v0.99.121 ile bayt bayt aynı. `tirman-ranked-test` ilk koşuda düştü, ardından iki kez geçti. Neden bu dilim değil: Ranked'in hile denetimi (`rankedSupheli`, v0.99.113'ten beri), tepeye 1–2 m eksik ölçümle varan dürüst kazananı bazen şüpheli sayıyor (12 denemede 2). Ayrı sürümde düzeltilir.

Duman denemesi (gerçek Chrome, konsol 0 hata, dış istek yok): **kapalı geçti**, **açık geçti** (Dilim 6'daki ekranlar; ikisi de temiz cihazdan, açılış, dil, giriş ve tanıtımdan geçerek).

## 6. Görüntüler

Çalışma klasöründe (depoya girmez), `g48\`: `_tr390.jpg`, `_en412.jpg`, `_buyuk360.jpg`, `_yatay844.jpg` (12 sahne), `_once-sonra.jpg` (kapalı ve açık).

## 7. Açık noktalar

- Yedi dilim tamam, hepsi anahtarın arkasında. Öntanımlı yapılması ayrı karar (Törehan'ın telefonda bakmasından sonra).
- Rank ödülleri sayfası (`?yaris=2`) ve öğretim ekranları (`?yaris=2`) bu dizinin dışında kaldı.
- ~~Yatay dil seçimi (kapalı görünüş)~~: v0.99.126'da yapıldı (§3, yedinci istisna).
- Telefonda denenmedi.
