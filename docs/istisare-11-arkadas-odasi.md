# İstişare 11 · Görev 5a: arkadaş odası (arayüz yaklaşımı ve kurulum adımları)

> Durum (06/12/2026): **onay bekliyor** (Fable üzerinden Törehan). Onaya dek kod yazılmaz. Kaynak: Fable'ın Görev 5a brifi (05/12), onaylı Kapışma arayüzü `docs/istisare-11-arayuz.md` (§4 rakip aranıyor, §6 maç kartı, §9 sonuç, §10 durumlar).
> Dil: Askıda Menü (kancalara asılı çıkartma etiketler, kalın çizgi, sert gölge, Lilita One; büyüme ve yakınlaşma yok, salınım ve kayma var). Dokunma alanı ≥44 px, güvenli alanlar, Android geri tuşu. 360×640, 375×667, 390×844, 430×932.
> Kural: arkadaş odası **sıradan sayılır**: ücretsiz, rank yok, altın yok, özel görev yok. Paylaşılan veri yalnız oyuncu adı ve karakter görünümü.

## 1 · Akış (tek bakışta)

```
Kapışma alt sayfası ─► [Arkadaşla] ─► Oda kur ─► Mod seç ─► Bekleme odası (kod + Davet et) ─► arkadaş katıldı ─► Başlat ─► Maç kartı ─► 3·2·1 ─► Maç ─► Sonuç ─► Rövanş (iki taraflı) / Odaya dön / Ana menü
                                    └─► Koda katıl ─► kod yaz ─────────► Bekleme odası (misafir) ─────────────► (kuran başlatır) ─► …
Paylaşılan bağlantı (…/hoook/?oda=K7QF) ─► uygulama açılır ─► doğrudan "Odaya katılıyor" ─► Bekleme odası (misafir)
```

## 2 · Giriş: Kapışma alt sayfasında üçüncü seçenek

- Sıradan ve Ranked kartlarının **altında**, tam genişlikte, daha alçak (56 px) üçüncü asılı etiket: **Arkadaşla** + iki küçük figür ikonu, alt yazı "oda kur ya da koda katıl". Sıradan ve Ranked'in görünüşü değişmez; sezon ve altın satırları etiketin altına kayar.
- Açılış: v0.99.38'den beri (Törehan 06/12) sıradan Kapışma ve arkadaş odası ilk açılıştan herkese açık; bölüm eşiği yalnız Ranked'de (36).
- Dokununca alt sayfa yana kayarak iki seçenekli görünüme geçer (mod seçimi gibi, "‹ Geri" ile döner):
  - **Oda kur** (geniş turuncu düğme) → mod seçimi (bugünkü üç asılı mod kartı, aynı bileşen) → oda kurulur → bekleme odası.
  - **Koda katıl** (ikincil düğme) → kod girişi (§4).
- Sunucu yayında değilken (Worker yüklenmeden) etiket görünmez; yerelde `?online=yerel` ile açılır. Böylece yarım akış yayına çıkmaz.

## 3 · Oda kurma ve paylaşma (mevcut meydan okuma deseni)

- Oda kodu **4 harf**, karışan harfler yok (I, O, 0, 1 yok; 31 karakterli alfabe, ~920 bin kod). Sunucu üretir, çakışmayı kendisi çözer.
- Bağlantı: `https://thorehan.github.io/hoook/?oda=K7QF` (meydan okumadaki `?meydan=` deseni). Bağlantıyı açan uygulamaya doğrudan "Odaya katılıyor…" perdesiyle girer; ana ekrandan geçmez.
- **Davet et** düğmesi telefonun paylaşım menüsünü açar (`navigator.share`): "Hoook!'ta benimle kapış! Oda kodu: K7QF" + bağlantı. Paylaşım yoksa bağlantı panoya kopyalanır, kısa bildirim "Davet bağlantısı kopyalandı".
- Kod tabelasına dokunmak yalnız kodu kopyalar ("Kod kopyalandı"). Yan yana oturanlar kodu sesle söyler.

## 4 · Koda katıl (kod girişi)

- Alt sayfada asılı tabela "Oda kodu", altında **dört ayrı harf kutusu** (her biri 56×64 px, Lilita One 32 px). Tek gizli metin kutusu (`autocapitalize="characters"`, `autocomplete="off"`, `inputmode="text"`), yazılan harf sıradaki kutuya düşer; küçük harf büyür, alfabe dışı harf alınmaz, yapıştırma çalışır (panoda `?oda=` bağlantısı varsa kodu ondan alır).
- Dördüncü harf yazılınca kendiliğinden katılmayı dener (ayrıca "Katıl" düğmesi de var, klavyenin üstünde kalır).
- Klavye açılınca alt sayfa yukarı kayar; kutular ve düğme 360×640'ta klavyenin üstünde görünür (alt sayfa bu görünümde kaydırmasız ~300 px).
- Hatalı kodda kutular kısa yanlamasına sallanır (büyüme yok), altta kırmızı satır (§8).

## 5 · Bekleme odası

Tam ekran koyu perde (bugünkü "Rakip aranıyor" perdesi ile aynı çerçeve), yukarıdan aşağı:

1. Asılı tabela **Arkadaş odası**, altında büyük **kod tabelası** "K7QF" (dokununca kopyalar).
2. İki asılı kart yan yana: **Sen** (karakterin, adın, "kuran" küçük taç-kanca işareti) ve **boş yuva**: kesik çizgili kart, içinde kancada salınan Çıra ve "Bekleniyor…". 360 px'te de yan yana sığar (2 × 148 px).
3. **Mod satırı:** üç küçük asılı etiket (Yarış · 30 Saniye · Sudan Kaç), seçili olan dolu. Kuran değiştirebilir; misafir yalnız görür ("Modu {ad} seçer").
4. Düğmeler:
   - Kuran: **Davet et** (arkadaş gelene dek birincil) → arkadaş gelince **Başlat** birincil olur, Davet et küçülür.
   - Misafir: düğme yok, satır "{ad} başlatacak".
   - Herkes: **Odadan çık** (metin düğmesi). Android geri tuşu = Odadan çık (arkadaş varken "Odadan çıkılsın mı?" sorar).
5. Alt satır (küçük): "Oda 10 dk açık kalır · 9:41". Son 1 dakikada sarı.

**Arkadaş katıldı anı:** boş yuva kartı yukarı kayıp çıkar, yerine arkadaşın kartı iple iner ve sallanır; kısa tını + kısa titreşim; Başlat düğmesi bir kez salınır. Yazı yok, büyüme yok.

**Başlat:** iki tarafta da aynı anda maç kartına geçilir (sunucu ortak başlangıç anını gönderir). Bundan sonrası onaylı akış: maç kartı (rakip kartında "yapay" yerine "arkadaş" etiketi; görev etiketi yok), 3·2·1 (sunucu saatine göre, iki tarafta aynı), maç, sonuç.

## 6 · Sonuç ve iki taraflı rövanş

- Kazananı sunucu ilan eder (sim zamanına göre). Önce biten tarafta kart açılır ama tabela yerine "Tepeye vardın · {ad} bekleniyor" satırı ve salınan kanca görünür; karar gelince tabela iner (Kazandın / Kaybettin / Berabere). Bekleme sınırı: rakibin sim zamanı ilerlemezse §10'daki 5 sn kuralı.
- Altın ve rank satırı yok. Satırlar: Sen ve {ad} (mod ölçüsü, onaylı §9 gibi).
- Düğmeler:
  - **Rövanş** (birincil): aynı mod, yeni parkur. Basan tarafta "Rövanş istedin · {ad} bekleniyor" ve 15 sn'lik ince çubuk; arkadaşın kartında "{ad} rövanş istiyor" pulu ve Rövanş düğmesi bir kez salınır. İkisi de basınca doğrudan maç kartı. 15 sn dolarsa istek düşer, düğme yeniden basılabilir.
  - **Odaya dön**: bekleme odasına (kuran mod değiştirebilir). Biri odaya dönerse öbürünün kartında "{ad} odaya döndü" satırı, Rövanş "Odaya dön"e dönüşür.
  - **Ana menü**: odadan çıkar; öbür tarafta "{ad} odadan ayrıldı", Rövanş kapanır.

## 7 · Kopma ve arka plan (onaylı §10, odaya uyarlanmış)

- **Maçta rakip koptu:** silüet donar, hedef satırında küçük "bağlantı bekleniyor" rozeti (mini); 5 sn dönmezse "{ad}'ın bağlantısı koptu · kazandın".
- **Maçta sen koptun:** maç sürer; üst panelde küçük kopuk-bağlantı ikonu (mini, yazı yok). Bağlantı dönünce sonuç gönderilir; maç bitiminden 10 sn sonra hâlâ yoksa yenilgi. Sonuç kartında "Bağlantı koptu" nedeni.
- **Arka plan:** canlı maçta 10 sn sonra yenilgi (onaylı). Bekleme odasında arka plan maçı başlatmaz; dönünce oda yerindeyse devam eder.
- **Bekleme odasında kopma:** "Bağlantı bekleniyor…" satırı; 30 sn içinde dönersen oda aynı; dönmezsen oda kapanır.

## 8 · Durumlar

| Durum | Nerede | Görünüş |
|---|---|---|
| Yükleniyor | oda kurulurken, koda katılırken, bağlantıdan açılınca | kod tabelası ya da kutular yerinde, içinde kancada salınan Çıra; "Oda kuruluyor…" / "Odaya katılıyor…"; Vazgeç (≥44 px) |
| Kod geçersiz | kod girişi, bağlantı | kutular yanlamasına sallanır, "Bu kodla oda yok"; bağlantıdan gelindiyse Kapışma alt sayfası "Koda katıl" görünümünde açılır, kutular boş |
| Oda dolu | kod girişi, bağlantı | "Bu oda dolu (2 kişi)" + "Yeni oda kur" |
| Oda süresi doldu | bekleme odası (10 dk, arkadaş gelmedi), eski bağlantı | "Oda kapandı" + "Yeni oda kur" (aynı mod) |
| Kuran çıktı | misafirin bekleme odası | "{ad} odayı kapattı" + "Tamam" (alt sayfaya döner) |
| Bağlantı yok | her adım | "İnternet yok" + "Tekrar dene"; sıradan Kapışma'ya (bot) geçiş düğmesi "Bota karşı oyna" |
| Sunucu cevap vermiyor | oda kur, katıl | "Arkadaş odası şu an açılamıyor" + "Tekrar dene" |
| Sürüm farkı | katılırken | "Arkadaşın oyunun eski sürümünde · sayfayı yenilesin" (iki taraf da görür; protokol sürümü uyuşmazsa) |
| Başarı | arkadaş katıldı | §5 "arkadaş katıldı anı" |

## 9 · Ekran boyutları

- **360×640:** bekleme odasında kartlar 2 × 148 px yan yana, mod etiketleri tek satır (3 × 96 px), düğmeler alt alta; kod girişinde klavye açıkken kutular ve Katıl görünür.
- **375×667 / 390×844:** aynı düzen, üstte daha çok boşluk.
- **430×932:** tabelalar en çok 400 px; kartlar 2 × 170 px.
- Dört boyutta ekran görüntüsüyle denenir (alt sayfa üçüncü seçenek, Oda kur/Koda katıl, kod girişi + klavye, bekleme odası boş/dolu, misafir görünüşü, rövanş bekleniyor, durumlar).

## 10 · Karar gereken iki nokta (önerimle)

1. **Yeni oyuncu bağlantıyı açarsa** (5. bölümden önce, hatta hiç oynamamış): önerim bağlantı herkese çalışsın (sosyal davet kapalı kapıya çarpmasın). Parkur iki oyuncunun öğrendiği halka türlerinin kesişimiyle zaten sade kurulur; maç kartında tek satır kontrol ipucu ("Sol yarı sola, sağ yarı sağa kanca atar") çıkar. Alternatif: 5. bölüme dek "Önce 5. bölümü geç" ve Hikâye'ye yönlendirme.
   **Karar (Törehan 06/12):** herkese açık; Kapışma ve arkadaş odası ilk açılıştan açık (v0.99.38).
2. **Mod seçimi:** önerim oda kurulurken seçilsin, bekleme odasında kuran değiştirebilsin (misafir öneremez; basit kalsın).

## 11 · Uygulama sırası (onaydan sonra)

1. Sunucu: `sunucu/src/oda.js` (Durable Object, SQLite tabanlı, WebSocket Hibernation), `POST /oda` (kur), `GET /oda/<kod>/ws` (bağlan), `GET /oda/saglik`; `wrangler.toml`'a bağlama ve göç. Sahte sunucuya (`tools/sahte-sunucu.js`) oda desteği.
2. İstemci ağ kaynağı: rakip kaynağı arayüzüne ağdan gelen konum akışı (toplu, seyrek; sim zamanıyla), ortak başlangıç, sim zamanına göre sonuç.
3. Arayüz: alt sayfa üçüncü seçenek, Oda kur / Koda katıl, bekleme odası, rakip katıldı anı, rövanş, durumlar; İngilizce metinler.
4. Ölçüm: iki sekme uçtan uca üç mod; yapay gecikme (200 ms, 1 sn) ve paket kaybı; kopma senaryoları; maç başına istek birimi.
5. Bu sürümde etiket yalnız yerelde (`?online=yerel`) görünür; Törehan Worker'ı yükleyince küçük bir sürümle canlıda açılır.

**Maç başına istek birimi (ön hesap, ölçülecek):** oda kurma 1 + iki WebSocket bağlantısı 2 + konum akışı (iki taraf 2 Hz toplu, ~40 sn'lik maçta ~160 mesaj = 8 birim) + denetim mesajları (~20 mesaj = 1 birim) ≈ **12 birim**; hedef <30. Süre tarafında (ücretsiz katman günde 13.000 GB-sn) 40 sn'lik maç ~5 GB-sn, yani günde ~2.500 maç; ilk sınır bu çıkıyor, Fable'ın 1.500–2.000 tahminine yakın.

## 12 · Sunucuyu yayına alma adımları (Törehan için)

**Ne zaman:** Görev 5a'nın sunucu kodu yayına girdiğinde (sürüm notunda "Worker yüklenmeye hazır" yazacak). Hesap ve giriş Törehan'da; anahtar ya da parola hiçbir yere yazılmaz, bu adımlar da hiçbir gizli değer istemez. Yeni hesap ya da ücretli plan gerekmez: Durable Object ücretsiz katmanda SQLite tabanlı olarak çalışır (`wrangler.toml`'daki göç bunu seçer).

Windows PowerShell'de, proje klasöründe:

1. Güncel kodu al:
   ```powershell
   git pull
   ```
2. Sunucu klasörüne geç:
   ```powershell
   cd sunucu
   ```
3. Cloudflare girişini denetle (hesap adı görünmeli):
   ```powershell
   npx wrangler@4 whoami
   ```
   "You are not authenticated" derse tarayıcıda giriş için:
   ```powershell
   npx wrangler@4 login
   ```
4. Yayınla:
   ```powershell
   npx wrangler@4 deploy
   ```
   Çıktıda `hoook-skor` adresi ve `ODA` adlı Durable Object bağlaması görünmeli. Hata çıkarsa çıktının son 15 satırını olduğu gibi Fable'a ilet (içinde gizli değer yoktur).
5. Oda sunucusunu denetle (yanıt `{"ok":true,...}` olmalı):
   ```powershell
   Invoke-RestMethod https://hoook-skor.torehan-anbarli.workers.dev/oda/saglik
   ```
6. Skor tablosunun bozulmadığını denetle (liste dönmeli, boş olabilir):
   ```powershell
   Invoke-RestMethod "https://hoook-skor.torehan-anbarli.workers.dev/tablo?tahta=g-2026-12-06"
   ```
7. 5. ve 6. adımın sonucunu Fable'a yaz. Sonra ben canlıda etiketi açan küçük sürümü yayınlarım.

**Geri alma (gerekirse):** `sunucu` klasöründe
```powershell
npx wrangler@4 rollback
```
Worker bir önceki sürüme döner (skor tablosu eski hâliyle sürer). Oda sınıfı hesapta kalır, zararsızdır.

**Kullanımı izleme:** dash.cloudflare.com → Workers & Pages → `hoook-skor` → Metrics (istek sayısı); Durable Objects sekmesinde günlük istek ve süre. Ücretsiz sınıra yaklaşılırsa (günde 100.000 istek ya da 13.000 GB-sn) yeni oda açılmaz, oyuncu "Arkadaş odası şu an açılamıyor" görür; maçlar bozulmaz.
