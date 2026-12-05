# İstişare 11 · Kapışma arayüz yaklaşımı (Görev 1 · Adım C)

> Durum (05/12/2026, Törehan, Fable üzerinden): **§3–§11 onaylandı**; §2 (giriş yeri) onaylanmadı: giriş ana ekranda olacak, yeni yaklaşım `docs/istisare-11-ana-ekran.md` (onay bekliyor). Giriş onaylanana kadar Kapışma menüye bağlanmaz; onaylı ekranlar adresle açılan akışta çalışır. Mekanik v0.99.31'de adresle denenebilir: `?kapisma=yaris|otuz|su|cark&bot=0–4`.
> Dil: Askıda Menü (kancalara asılı çıkartma etiketler, kalın çizgi, sert gölge, Lilita One; büyüme ve yakınlaşma yok, salınım ve kayma var). Dokunma alanı ≥44 px, güvenli alanlar, Android geri tuşu. 360×640, 375×667, 390×844, 430×932.

## 1 · Akış (tek bakışta)

```
Yarışma sekmesi ─► [KAPIŞMA tabelası] ─► Sıradan ─► Mod seç ─► Rakip aranıyor ─► Maç kartı ─► 3·2·1 ─► Maç ─► Sonuç ─► Rövanş / Mod değiştir / Çık
                                     └─► Ranked ──────────────► Rakip aranıyor ─► Çark ─► Maç kartı ─► 3·2·1 ─► Maç ─► Sonuç ─► Yeni maç / Çık
```

## 2 · Giriş noktası (ONAYLANMADI; yerine `docs/istisare-11-ana-ekran.md`)

- Yarışma sekmesinin en üstüne, iki iple asılı geniş bir **KAPIŞMA** tabelası; altında iki asılı düğme: **Sıradan** (ücretsiz) ve **Ranked** (Görev 2'de giriş ücreti rozeti, Görev 3'te rank rozeti bu düğmeye eklenir). Altında bugünkü Sıralama (Haftalık / Günlük) aynen kalır, sayfa kayar.
- Kademeli açılış: `ACILIS` listesine `kapisma` (10. bölüm, Günlük ve Haftalık'la aynı eşik). Kilitliyken tabela soluk, kilit ikonu ve "10. bölümü geçince açılır"; basınca kısa bildirim (bugünkü kilit davranışı).
- Ana ekrandaki OYNA kartlarına eklenmez (OYNA Hikâye'nin; Kapışma bir yarışma modu).

## 3 · Mod seçimi (yalnız sıradan)

- Alt sayfa (sheet) içinde üç asılı kart, alt alta: ikon, mod adı ve tek cümle kural.
  - **Yarış**: "İlk tepeye varan kazanır · ~35 sn"
  - **30 Saniye**: "En yüksek hıza ulaşan kazanır · 30 sn"
  - **Sudan Kaç**: "Su hızlanarak yükselir, son kalan kazanır · ~40 sn"
- Son oynanan mod üstte işaretli durur (tek dokunuşla tekrar).
- Kartlar seçilince kısa salınır (büyüme yok), sheet kayarak "Rakip aranıyor"a geçer.

## 4 · Rakip aranıyor

- Tam ekran koyu perde, ortada iple asılı küçük tabela: Çıra kancada salınır, altında süre (0:03…) ve **Vazgeç** (geniş, ≥44 px).
- Bot döneminde 1,5–3 sn sonra "Rakip bulundu". Görev 5'te gerçek arama; 30 sn bulunamazsa:
  - **Rakip yok** durumu: "Şu an rakip bulunamadı" + iki düğme: "Bota karşı oyna" (sıradanda) / "Tekrar ara". Ranked'de ücret kesilmez (Görev 2 kuralı).
  - **Bağlantı yok**: "İnternet yok" + sıradanda "Bota karşı oyna"; ranked kapalı.
- Android geri tuşu = Vazgeç.

## 5 · Çark (yalnız ranked)

- Rakip bulununca çark (Bronze ve Silver'da iki dilim: Yarış · Sudan Kaç; Gold'dan itibaren üç dilim, 30 Saniye eklenir; Görev 3'e dek iki dilim) asılı bir kancada döner, ~2 sn yavaşlar, ok bir dilimde durur, dilim hafif sallanır. Sonuç tohumdan (ileride sunucudan) önceden bellidir; çark yalnız gösterir.
- "Hareketi azalt" açıksa dönmez, doğrudan sonucu gösterir.

## 6 · Maç kartı ve geri sayım

- Ortada iki asılı kart yan yana (dar ekranda üst üste): **Sen** (karakterin, adın) ve **Rakip** (karakteri silik, adı, sarı "yapay" etiketi; Görev 5'te gerçek oyuncuda etiket yok). Aralarında "VS" çivisi.
- Altında mod adı ve tek cümle kural; Görev 3'te özel görev rozeti buraya gelir.
- 3 · 2 · 1: büyük sayı tabelası kancadan sallanarak değişir (yakınlaşma yok), her saniye kısa tık sesi, "1"den sonra perde kalkar. Tırmanış başlamadan önce olduğu için büyük yazı kuralına aykırı değil. Geri sayımda dokunuş sayılmaz.

## 7 · Maç içi üst panel (bugünkü HUD düzeni, mod başına)

| Mod | Ortadaki büyük sayı | Sol rozet | Sağ rozet |
|---|---|---|---|
| Yarış | süre | metre / 500 | rakibin metresi |
| 30 Saniye | kalan saniye (son 5 sn renk değiştirir, büyümez) | senin en yüksek hızın (m/sn), yeni rekor anında rozet zıplar | rakibin en yüksek hızı |
| Sudan Kaç | süre | suya mesafe (m) | rakip durumu (yanıyor / söndü ikonu) |

- Hedef satırı (bugün "Rakip: Orta · yapay"): rakip adı ve yapay etiketi; Görev 3'te özel görev rozeti.
- **Mini yükseklik göstergesi:** ekranın sağ kenarında ince dikey ray (6 px, duraklat düğmesinin altından başlar). Yarış'ta 0–500 m; diğer modlarda ikinizin arasındaki farkı gösteren kayan pencere. Sen dolu nokta, rakip boş halka. Yazı yok.
- Rakip ekran dışındaysa kenarda küçük ok ve "+31 m" (11 px, mini yazı; v0.99.31'de deneme hâli çalışıyor).

## 8 · Soluk rakip (Törehan'ın kararı)

- Silik siluet: karakterin dış hattı, renksiz, %30 opaklık; 1 px ince ip. Efekt, ses, titreşim yok; alevlenme, TAM, akış görüntüsü yok.
- Söndüğünde (Sudan Kaç) siluet yarım saniyede kaybolur, ses yok.
- v0.99.31'de deneme çizimi: düz daire + ince ip. Onaydan sonra karakterin silik hattına geçer.

## 9 · Sonuç kartı

- Asılı tabela: **Kazandın! / Kaybettin / Berabere**; altında mod ve neden ("Tepeye ilk varan kazanır", "Hızlar eşit: yüksekte olan kazandı" …).
- İki satır: Sen ve Rakip (yapay); mod ölçüsü: Yarış süre ya da "6 m kaldı", 30 Saniye hız + yükseklik, Sudan Kaç dayanma süresi + metre. Kazanan satır hafif parlar.
- Ranked'de (Görev 2–3): altın değişimi (+17 / −10) ve rank puanı (+25 / −10) satırları, günlük altın tavanı notu.
- Düğmeler: sıradanda **Rövanş** (aynı mod, yeni parkur), **Mod değiştir**, **Ana menü**; ranked'de **Yeni maç** (yeniden arama, ücret yeniden), **Ana menü**.
- Canlı dönemde rövanş iki taraflı: "Rövanş istedin · rakip bekleniyor (10 sn)"; rakip isterse karta "Rakip rövanş istiyor" ve kabul düğmesi.

## 10 · Durumlar

- **Yükleniyor:** parkur anında kurulur; ağ döneminde maç kartı rakip hazır olana dek "hazırlanıyor" der.
- **Duraklat:** maçta duraklat yoktur (iki tarafın saati aynı). Duraklat düğmesi "Maçtan çık?" sorar: "Çıkarsan yenilmiş sayılırsın" (ranked'de ücret gider). Bot döneminde bile aynı davranış (alışkanlık bozulmasın). Uygulama arka plana atılırsa canlı maçta 10 sn sonra yenilgi.
- **Bağlantı koptu (Görev 5):** rakip silueti donar, küçük "bağlantı bekleniyor" rozeti; 5 sn dönmezse "Rakibin bağlantısı koptu · kazandın". Kendi bağlantın koparsa maç sürer, sonuç geri gelince gönderilir; dönmezse yenilgi.
- **Rakip bulunamadı / internet yok:** §4.

## 11 · Ekran boyutları

- 360×640: ray ve ok pause düğmesiyle çakışmaz (ray düğmenin altından başlar); maç kartı üst üste dizilir; mod kartları kaydırmasız sığar (üç kart × 88 px).
- 430×932: kartlar yan yana; tabelalar en çok 400 px.
- Dört boyutta ekran görüntüsüyle denenir.

## 12 · Uygulama sırası (onaydan sonra)

1. Giriş tabelası + mod seçimi + rakip aranıyor (bot) + maç kartı + geri sayım.
2. Üst panel, mini ray, silik karakter hattı.
3. Sonuç kartı ve rövanş; duraklat → "maçtan çık".
4. Çark (ranked); Görev 2 ücret ve Görev 3 rank rozetleri bu iskelete eklenir.

## Kararlar (Törehan 05/12, Fable üzerinden)

1. Maçta duraklat yok; maçtan çıkan yenilir (sıradanda da, bot döneminde de).
2. Sıradan rövanş: aynı mod, yeni parkur.
3. Giriş ana ekranda (bkz. `docs/istisare-11-ana-ekran.md`). Açılış: sıradan 5., ranked 10. bölümden sonra; 5–10 arasında ranked kilitli görünür.
4. 30 Saniye kuralı aynı; sıradanda her zaman var, ranked çarkında Gold'dan itibaren.
